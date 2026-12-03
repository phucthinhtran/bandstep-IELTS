import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, rmdir, unlink } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));

async function loopbackPort() {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
  return port;
}

async function testServer(t) {
  const directory = await mkdtemp(join(tmpdir(), 'bandstep-accounts-test-'));
  const databaseFile = join(directory, 'bandstep.sqlite');
  let child;

  async function stop() {
    if (child && child.exitCode === null && child.signalCode === null) {
      const closed = once(child, 'exit');
      child.kill();
      await closed;
    }
  }

  t.after(async () => {
    await stop();
    for (const file of await readdir(directory)) {
      if (/^bandstep\.sqlite(?:-shm|-wal|-journal)?$/.test(file)) await unlink(join(directory, file));
    }
    await rmdir(directory);
  });

  const port = await loopbackPort();
  const origin = `http://127.0.0.1:${port}`;

  async function start() {
    child = spawn(process.execPath, ['serve.mjs'], {
      cwd: project,
      env: { ...process.env, BANDSTEP_PORT: String(port), BANDSTEP_DATA_DIR: directory, BANDSTEP_HTTPS_ORIGIN: '' },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true
    });
    let errors = '';
    child.stderr.on('data', chunk => { errors += chunk; });
    const output = createInterface({ input: child.stdout });
    await Promise.race([
      once(output, 'line', { signal: AbortSignal.timeout(8000) }),
      once(child, 'exit').then(() => { throw new Error(errors || 'Không khởi động được máy chủ kiểm thử.'); })
    ]).finally(() => output.close());
  }

  async function request(path, { body, cookie, extraHeaders } = {}) {
    const response = await fetch(`${origin}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json', Origin: origin }),
        ...(cookie ? { Cookie: cookie } : {}),
        ...extraHeaders
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(6_000)
    });
    const setCookie = response.headers.get('set-cookie') ?? '';
    return {
      status: response.status,
      data: await response.json(),
      setCookie,
      cookie: setCookie.split(';')[0],
      retryAfter: response.headers.get('retry-after')
    };
  }
  return { directory, databaseFile, origin, start, stop, request };
}

function auth(request, action, body, cookie) {
  return request(`/api/auth/${action}`, { body, cookie });
}

function expectFields(result, status, fields) {
  assert.equal(result.status, status, JSON.stringify(result.data));
  for (const field of fields) assert.ok(result.data.fieldErrors?.[field], field);
}

test('Máy chủ vẫn phục vụ giao diện và tài nguyên ở các URL cũ', { timeout: 15_000 }, async t => {
  const server = await testServer(t);
  await server.start();

  const homepage = await fetch(server.origin);
  assert.equal(homepage.status, 200);
  const html = await homepage.text();
  assert.match(html, /id="main-content"/);
  const head = html.split('</head>')[0];
  const files = [...head.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map(match => match[1]);
  assert.ok(files.includes('app.js'));
  assert.ok(files.includes('assets/__header/bandstep-logo.png'));

  await Promise.all(files.map(async file => {
    const response = await fetch(new URL(file, server.origin), { method: 'HEAD' });
    assert.equal(response.status, 200, file);
    assert.ok(response.headers.get('content-type'), file);
  }));

  for (const path of ['/src/account-server.mjs', '/package.json']) {
    const response = await fetch(new URL(path, server.origin), { method: 'HEAD' });
    assert.equal(response.status, 404, path);
  }
});

test('Đăng ký, đăng nhập, lưu phiên, đổi mật khẩu và đăng xuất bằng SQLite', { timeout: 40_000 }, async t => {
  const server = await testServer(t);
  await server.start();
  const send = (action, body, cookie) => auth(server.request, action, body, cookie);
  const password = randomUUID();
  const email = { name: 'Học viên thử nghiệm', method: 'email', identifier: 'learner@example.test',
    password, confirmPassword: password, acceptTerms: true };
  const phone = { ...email, name: 'Học viên số điện thoại', method: 'phone', identifier: '202 555 0142', countryCode: '+1' };
  const emailLogin = { method: 'email', identifier: email.identifier, password };
  const phoneLogin = { method: 'phone', identifier: phone.identifier, countryCode: phone.countryCode, password };

  expectFields(await send('register', {}), 400, ['name', 'identifier', 'password', 'confirmPassword', 'acceptTerms']);
  expectFields(await send('register', { ...email, identifier: 'dia-chi-sai' }), 400, ['identifier']);
  expectFields(await send('register', { ...phone, identifier: '00' }), 400, ['identifier']);
  expectFields(await send('register', { ...email, password: 'ngan' }), 400, ['password']);
  expectFields(await send('register', { ...email, confirmPassword: 'khacmatkhau' }), 400, ['confirmPassword']);

  const emailSignup = await send('register', email);
  assert.equal(emailSignup.status, 201, JSON.stringify(emailSignup.data));
  assert.equal(emailSignup.cookie, '');
  assert.equal(emailSignup.data.user.role, 'student');
  assert.equal(emailSignup.data.user.identifierVerified, false);
  assert.ok(Date.parse(emailSignup.data.user.createdAt));
  assert.ok(Date.parse(emailSignup.data.user.updatedAt));
  assert.equal(emailSignup.data.user.hasPassword, true);
  assert.doesNotMatch(JSON.stringify(emailSignup.data), /"password(_hash|Hash|_salt|Salt)?"/i);

  const phoneSignup = await send('register', { ...phone, role: 'admin' });
  assert.equal(phoneSignup.status, 201, JSON.stringify(phoneSignup.data));
  assert.notEqual(phoneSignup.data.user.id, emailSignup.data.user.id);
  assert.equal(phoneSignup.data.user.role, 'student');
  assert.equal(phoneSignup.data.user.identifier, '+12025550142');
  assert.equal(phoneSignup.data.user.identifierVerified, false);
  expectFields(await send('register', { ...email, identifier: 'LEARNER@example.test' }), 409, ['identifier']);
  expectFields(await send('register', { ...phone, identifier: '+12025550142' }), 409, ['identifier']);
  const concurrentEmail = { ...email, identifier: 'concurrent@example.test' };
  const concurrent = await Promise.all([send('register', concurrentEmail), send('register', concurrentEmail)]);
  assert.deepEqual(concurrent.map(result => result.status).sort(), [201, 409]);

  const wrongLogin = await send('login', { ...emailLogin, password: 'mat-khau-khong-dung' });
  assert.equal(wrongLogin.status, 401);
  assert.equal(wrongLogin.cookie, '');
  const normal = await send('login', { ...phoneLogin, remember: false });
  assert.equal(normal.status, 200, JSON.stringify(normal.data));
  assert.match(normal.setCookie, /HttpOnly; SameSite=Strict/);
  assert.doesNotMatch(normal.setCookie, /Max-Age|Expires/i);
  assert.equal((await send('session', undefined, normal.cookie)).data.user.id, phoneSignup.data.user.id);
  const remembered = await send('login', { ...emailLogin, remember: true });
  assert.equal(remembered.status, 200, JSON.stringify(remembered.data));
  assert.match(remembered.setCookie, /Max-Age=604800/);
  assert.equal((await send('session', undefined, remembered.cookie)).data.user.id, emailSignup.data.user.id);
  assert.equal((await send('session')).data.user, null);

  const db = new DatabaseSync(server.databaseFile, { readOnly: true });
  try {
    const row = db.prepare('SELECT password_hash, terms_accepted_at FROM accounts WHERE id = ?')
      .get(emailSignup.data.user.id);
    assert.ok(row);
    assert.match(row.password_hash, /^\$argon2id\$v=19\$[^$]+\$[A-Za-z0-9+/]+\$[A-Za-z0-9+/]+$/);
    assert.ok(row.terms_accepted_at);
    assert.notEqual(row.password_hash, password);
    const contact = db.prepare('SELECT verified_at FROM account_identifiers WHERE account_id = ?').get(phoneSignup.data.user.id);
    assert.equal(contact.verified_at, null);
  } finally {
    db.close();
  }

  await server.stop();
  await server.start();
  assert.equal((await send('session', undefined, remembered.cookie)).data.user.id, emailSignup.data.user.id);
  const secondSession = await send('login', { ...emailLogin, remember: false });
  assert.equal(secondSession.status, 200);
  const newPassword = randomUUID();
  const change = { currentPassword: password, newPassword, confirmPassword: newPassword };
  const blockedChange = await send('change-password', change);
  assert.equal(blockedChange.status, 401);
  const wrongChange = await send('change-password', { ...change, currentPassword: 'khongdung' }, remembered.cookie);
  assert.ok([400, 401].includes(wrongChange.status));
  assert.ok(wrongChange.data.fieldErrors?.currentPassword);
  const changed = await send('change-password', change, remembered.cookie);
  assert.equal(changed.status, 200, JSON.stringify(changed.data));
  assert.match(changed.setCookie, /Max-Age=604800/);
  assert.equal((await send('session', undefined, remembered.cookie)).data.user, null);
  assert.equal((await send('session', undefined, secondSession.cookie)).data.user, null);
  assert.equal((await send('session', undefined, changed.cookie)).data.user.id, emailSignup.data.user.id);
  assert.equal((await send('login', emailLogin)).status, 401);
  assert.equal((await send('login', { ...emailLogin, password: newPassword })).status, 200);
  const loggedOut = await send('logout', {}, changed.cookie);
  assert.equal(loggedOut.status, 200);
  assert.match(loggedOut.setCookie, /Max-Age=0/);
  assert.equal((await send('session', undefined, changed.cookie)).data.user, null);
  assert.equal((await send('phone-code', {})).status, 404);
  assert.equal((await send('reset-password', {})).status, 404);
  assert.equal((await server.request('/api/auth/logout', {
    body: {}, extraHeaders: { Origin: 'https://other.example.test' }
  })).status, 403);

  let restricted;
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const result = await send('login', { ...phoneLogin, password: 'mat-khau-khong-dung' });
    if (result.status === 429) {
      restricted = result;
      break;
    }
    assert.equal(result.status, 401);
  }
  assert.ok(Number(restricted?.retryAfter) > 0);
});

test('Giữ nguyên tài khoản giáo viên, phiên và lớp cũ khi đổi cấu trúc SQLite', { timeout: 20_000 }, async t => {
  const server = await testServer(t);
  const db = new DatabaseSync(server.databaseFile);
  const userId = randomUUID();
  const password = randomUUID();
  const oldSession = randomBytes(32).toString('base64url');
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { cost: 32768, blockSize: 8, parallelization: 3, maxmem: 64 * 1024 * 1024 });
  try {
    db.exec(`
      CREATE TABLE accounts (
        id TEXT PRIMARY KEY NOT NULL, username TEXT NOT NULL COLLATE NOCASE UNIQUE, name TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
        password_salt TEXT NOT NULL, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL
      );
      CREATE TABLE class_sessions (
        id INTEGER PRIMARY KEY, host_id TEXT NOT NULL REFERENCES accounts(id), title TEXT NOT NULL,
        skill TEXT NOT NULL, description TEXT NOT NULL, starts_at TEXT NOT NULL, duration_minutes INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'scheduled'
      );
      CREATE TABLE account_sessions (
        token_hash TEXT PRIMARY KEY NOT NULL, account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        expires_at INTEGER NOT NULL
      );
    `);
    db.prepare("INSERT INTO accounts VALUES (?, 'giaovien-cu', 'Giáo viên cũ', 'teacher', ?, ?, ?)")
      .run(userId, salt.toString('base64url'), hash.toString('base64url'), Date.now());
    db.prepare("INSERT INTO class_sessions VALUES (1, ?, 'Lớp đã tạo', 'Reading', '', '2030-01-01T10:00:00Z', 30, 'scheduled')")
      .run(userId);
    db.prepare('INSERT INTO account_sessions VALUES (?, ?, ?)')
      .run(createHash('sha256').update(oldSession).digest('hex'), userId, Date.now() + 3600_000);
  } finally {
    db.close();
  }
  await server.start();
  assert.equal((await auth(server.request, 'session', undefined, `bandstep_session=${oldSession}`)).data.user.id, userId);
  const login = await auth(server.request, 'login', { method: 'email', identifier: 'giaovien-cu', password });
  assert.equal(login.status, 200, JSON.stringify(login.data));
  assert.equal(login.data.user.id, userId);
  assert.equal(login.data.user.role, 'teacher');
  const classes = await server.request('/api/classes', { cookie: login.cookie });
  assert.equal(classes.data.classes[0].canManage, true);
  const migrated = new DatabaseSync(server.databaseFile, { readOnly: true });
  try {
    assert.deepEqual(migrated.prepare('PRAGMA foreign_key_check').all(), []);
    assert.match(migrated.prepare('SELECT password_hash FROM accounts WHERE id = ?').get(userId).password_hash, /argon2id/i);
  } finally {
    migrated.close();
  }
  const roleTool = join(project, 'Quan-ly-vai-tro.mjs');
  await t.test('Đổi quyền bằng công cụ quản trị làm hết hiệu lực phiên cũ', {
    skip: existsSync(roleTool) ? false : 'Công cụ quản trị chỉ có trên máy chủ dự án.'
  }, async () => {
    const roleUpdate = spawn(process.execPath, [roleTool, 'set', userId, 'admin'], {
      cwd: project, env: { ...process.env, BANDSTEP_DATA_DIR: server.directory }, stdio: 'ignore', windowsHide: true
    });
    const [exitCode] = await once(roleUpdate, 'exit');
    assert.equal(exitCode, 0);
    assert.equal((await auth(server.request, 'session', undefined, login.cookie)).data.user, null);
    const admin = await auth(server.request, 'login', { method: 'email', identifier: 'giaovien-cu', password });
    assert.equal(admin.data.user.role, 'admin');
  });
});

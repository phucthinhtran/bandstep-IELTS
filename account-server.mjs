import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { HttpError, readJson, sendJson } from './api-http.mjs';
import { hashPassword, verifyPassword } from './account-passwords.mjs';
import { accountTransaction, ensureAccountSchema } from './account-schema.mjs';

const cookieName = 'bandstep_session';
const sessionLifetime = 12 * 60 * 60;
const rememberedLifetime = 7 * 24 * 60 * 60;
const attemptWindow = 10 * 60 * 1000;
const usernamePattern = /^[a-z0-9._-]{3,32}$/;
const phoneFormats = new Map([
  ['+84', /^[1-9]\d{8}$/],
  ['+1', /^[2-9]\d{9}$/],
  ['+44', /^[1-9]\d{8,9}$/],
  ['+61', /^[1-9]\d{8,9}$/],
]);

function normalizeUsername(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function normalizeEmail(value) {
  const email = normalizeUsername(value);
  if (email.length > 254) return '';
  const parts = email.split('@');
  if (parts.length !== 2) return '';
  const [local, domain] = parts;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}$/.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return '';
  const labels = domain.split('.');
  const domainLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  return labels.length >= 2 && labels.every(label => domainLabel.test(label)) ? email : '';
}

function normalizePhone(value, countryCode = '+84') {
  if (typeof value !== 'string' || value.length > 32 || !/^\+?[0-9\s().-]+$/.test(value.trim())) return '';
  const compact = value.trim().replace(/[\s().-]/g, '');
  if (compact.startsWith('+')) {
    for (const [prefix, pattern] of phoneFormats) {
      if (compact.startsWith(prefix)) return pattern.test(compact.slice(prefix.length)) ? compact : '';
    }
    return /^\+[1-9]\d{6,14}$/.test(compact) ? compact : '';
  }
  const nationalNumber = countryCode === '+1' ? compact : compact.replace(/^0/, '');
  return phoneFormats.get(countryCode)?.test(nationalNumber) ? countryCode + nationalNumber : '';
}

function normalizeName(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/gu, ' ').normalize('NFC') : '';
}

function validName(value) {
  return value.length > 0 && value.length <= 60 && /\p{L}/u.test(value) && !/\p{Cc}/u.test(value);
}

function validPassword(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= 128;
}

function sessionToken(request) {
  const cookies = request.headers.cookie ?? '';
  const match = /(?:^|;\s*)bandstep_session=([A-Za-z0-9_-]{43})(?=;|$)/.exec(cookies);
  return match?.[1];
}

function tokenDigest(token) {
  return createHash('sha256').update(token).digest('hex');
}

function sessionCookie(token, maxAge, secure) {
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict${maxAge === null ? '' : `; Max-Age=${maxAge}`}${secure ? '; Secure' : ''}`;
}

function publicAccount(account) {
  const { id, username, name, role } = account;
  return { id, username, name, role };
}

function ownerAccount(account) {
  const { created_at, updated_at, has_password, identifier, method, verified_at } = account;
  return {
    ...publicAccount(account),
    createdAt: new Date(created_at).toISOString(),
    updatedAt: new Date(updated_at).toISOString(),
    hasPassword: Boolean(has_password),
    ...(identifier ? { identifier, method, identifierVerified: verified_at !== null } : {}),
  };
}

function validateFields(fieldErrors) {
  if (Object.keys(fieldErrors).length) throw new HttpError(400, 'Vui lòng kiểm tra các thông tin bên dưới.', fieldErrors);
}

function invalidLogin() {
  return new HttpError(401, 'Tài khoản hoặc mật khẩu chưa đúng.');
}

function sameCredentials(left, right) {
  return left?.password_hash === right?.password_hash && left?.password_salt === right?.password_salt;
}

function uniqueUsername(id) {
  return `acct-${id.replaceAll('-', '').slice(0, 27)}`;
}

function contactInput(body) {
  const supplied = body.identifier ?? body.username;
  const method = body.method ?? (typeof supplied === 'string' && supplied.includes('@') ? 'email' : 'phone');
  const identifier = method === 'email' ? normalizeEmail(supplied)
    : method === 'phone' ? normalizePhone(supplied, body.countryCode) : '';
  const message = method === 'email' ? 'Hãy nhập địa chỉ email hợp lệ.'
    : method === 'phone' ? 'Hãy nhập số điện thoại hợp lệ và chọn đúng mã quốc gia.'
      : 'Hãy chọn email hoặc số điện thoại.';
  return { identifier, method, message };
}

export function createAccountsApi(db, httpsHost) {
  ensureAccountSchema(db);

  const createAccount = db.prepare(`
    INSERT INTO accounts (id, username, name, role, password_salt, password_hash, created_at, updated_at, terms_accepted_at)
    VALUES (?, ?, ?, 'student', '', ?, ?, ?, ?)
  `);
  const findSocialAccount = db.prepare(`
    SELECT account_id FROM account_social_identities WHERE provider = ? AND app_id = ? AND subject = ?
  `);
  const createSocialIdentity = db.prepare(`
    INSERT INTO account_social_identities (provider, app_id, subject, account_id) VALUES (?, ?, ?, ?)
  `);
  const findLegacyUsername = db.prepare(`
    SELECT accounts.id FROM accounts LEFT JOIN account_identifiers ON accounts.id = account_identifiers.account_id
    WHERE accounts.username = ? AND accounts.password_hash <> '' AND account_identifiers.account_id IS NULL
  `);
  const findIdentifier = db.prepare('SELECT account_id FROM account_identifiers WHERE identifier = ?');
  const createIdentifier = db.prepare('INSERT INTO account_identifiers (identifier, method, account_id) VALUES (?, ?, ?)');
  const accountFields = `accounts.id, accounts.username, accounts.name, accounts.role,
    accounts.created_at, accounts.updated_at, (accounts.password_hash <> '') AS has_password,
    account_identifiers.identifier, account_identifiers.method, account_identifiers.verified_at`;
  const findAccount = db.prepare(`
    SELECT ${accountFields}
    FROM accounts LEFT JOIN account_identifiers ON accounts.id = account_identifiers.account_id
    WHERE accounts.id = ?
  `);
  const findSession = db.prepare(`
    SELECT ${accountFields}, account_sessions.remember
    FROM account_sessions JOIN accounts ON accounts.id = account_sessions.account_id
    LEFT JOIN account_identifiers ON accounts.id = account_identifiers.account_id
    WHERE account_sessions.token_hash = ? AND account_sessions.expires_at > ?
  `);
  const findCredentials = db.prepare('SELECT password_salt, password_hash FROM accounts WHERE id = ?');
  const upgradePassword = db.prepare("UPDATE accounts SET password_salt = '', password_hash = ? WHERE id = ?");
  const updatePassword = db.prepare("UPDATE accounts SET password_salt = '', password_hash = ?, updated_at = ? WHERE id = ?");
  const createSession = db.prepare(`
    INSERT INTO account_sessions (token_hash, account_id, expires_at, remember) VALUES (?, ?, ?, ?)
  `);
  const deleteSession = db.prepare('DELETE FROM account_sessions WHERE token_hash = ?');
  const deleteAccountSessions = db.prepare('DELETE FROM account_sessions WHERE account_id = ?');
  const deleteExpiredSessions = db.prepare('DELETE FROM account_sessions WHERE expires_at <= ?');
  const attempts = new Map();
  let nextAttemptCleanup = 0;

  function reserveAttempt(key, limit) {
    const now = Date.now();
    if (now >= nextAttemptCleanup) {
      for (const [expiredKey, attempt] of attempts) {
        if (attempt.resetAt <= now) attempts.delete(expiredKey);
      }
      nextAttemptCleanup = now + attemptWindow;
    }

    let attempt = attempts.get(key);
    if (!attempt || attempt.resetAt <= now) {
      attempt = { count: 0, resetAt: now + attemptWindow };
      attempts.set(key, attempt);
    }
    if (attempt.count >= limit) {
      const error = new HttpError(429, 'Bạn đã thử quá nhiều lần. Hãy đợi rồi thử lại.');
      error.retryAfter = Math.ceil((attempt.resetAt - now) / 1000);
      throw error;
    }
    attempt.count += 1;
    return () => {
      attempt.count -= 1;
      if (!attempt.count && attempts.get(key) === attempt) attempts.delete(key);
    };
  }

  function revokeSession(request) {
    const token = sessionToken(request);
    if (token) deleteSession.run(tokenDigest(token));
  }

  function usesHttps(request) {
    return Boolean(httpsHost && request.headers.host?.toLowerCase() === httpsHost);
  }

  function issueSession(request, accountId, remember) {
    const token = randomBytes(32).toString('base64url');
    const now = Date.now();
    const lifetime = remember ? rememberedLifetime : sessionLifetime;
    deleteExpiredSessions.run(now);
    revokeSession(request);
    createSession.run(tokenDigest(token), accountId, now + lifetime * 1000, Number(remember));
    return sessionCookie(token, remember ? lifetime : null, usesHttps(request));
  }

  function openSocialSession(request, provider, appId, identity) {
    const subject = identity?.subject;
    if (typeof appId !== 'string' || !appId || appId.length > 512 || typeof subject !== 'string'
      || !subject || subject.length > 255 || /\p{Cc}/u.test(subject)) {
      throw new Error('Danh tính đăng nhập thiếu thông tin xác thực.');
    }
    return accountTransaction(db, () => {
      const existing = findSocialAccount.get(provider, appId, subject);
      if (existing) return issueSession(request, existing.account_id, true);

      const id = randomUUID();
      const normalized = normalizeName(identity.name).replace(/\p{Cc}/gu, '');
      const name = [...normalized].slice(0, 60).join('');
      const now = Date.now();
      createAccount.run(id, uniqueUsername(id), name || `Thành viên ${id.slice(0, 6).toUpperCase()}`, '', now, now, null);
      createSocialIdentity.run(provider, appId, subject, id);
      return issueSession(request, id, true);
    });
  }

  function accountFromSession(request) {
    const token = sessionToken(request);
    return token ? findSession.get(tokenDigest(token), Date.now()) ?? null : null;
  }

  function authenticate(request) {
    const account = accountFromSession(request);
    return account ? publicAccount(account) : null;
  }

  function ensureIdentifierAvailable(identifier, method) {
    if (!findIdentifier.get(identifier)) return;
    const message = `${method === 'email' ? 'Email' : 'Số điện thoại'} này đã được đăng ký.`;
    throw new HttpError(409, message, { identifier: message });
  }

  async function register(request, response) {
    const body = await readJson(request, 8192);
    const name = normalizeName(body.name);
    const { identifier, method, message } = contactInput(body);
    const fields = {};
    if (!validName(name)) fields.name = 'Hãy nhập họ và tên hợp lệ, tối đa 60 ký tự.';
    if (!identifier) fields.identifier = message;
    if (!validPassword(body.password)) fields.password = 'Mật khẩu cần có 8–128 ký tự.';
    if (!body.confirmPassword) fields.confirmPassword = 'Hãy nhập lại mật khẩu.';
    else if (body.confirmPassword !== body.password) fields.confirmPassword = 'Hai mật khẩu chưa giống nhau.';
    if (body.acceptTerms !== true) fields.acceptTerms = 'Hãy đồng ý với điều khoản sử dụng để đăng ký.';
    validateFields(fields);

    reserveAttempt(`register:${request.socket.remoteAddress}`, 12);
    ensureIdentifierAvailable(identifier, method);

    const hash = await hashPassword(body.password);
    const id = randomUUID();
    const account = accountTransaction(db, () => {
      ensureIdentifierAvailable(identifier, method);
      const now = Date.now();
      createAccount.run(id, uniqueUsername(id), name, hash, now, now, now);
      createIdentifier.run(identifier, method, id);
      return findAccount.get(id);
    });
    sendJson(response, 201, { user: ownerAccount(account) });
  }

  async function login(request, response) {
    const body = await readJson(request, 8192);
    const { identifier, method, message } = contactInput(body);
    const username = normalizeUsername(body.identifier ?? body.username);
    const legacyUsername = (body.method === undefined || body.method === 'email') && usernamePattern.test(username) ? username : '';
    const fields = {};
    if (!identifier && !legacyUsername) fields.identifier = message;
    if (typeof body.password !== 'string' || body.password.length === 0) fields.password = 'Hãy nhập mật khẩu.';
    else if (body.password.length > 128) fields.password = 'Mật khẩu vượt quá 128 ký tự.';
    validateFields(fields);

    const id = identifier ? findIdentifier.get(identifier)?.account_id : findLegacyUsername.get(legacyUsername)?.id;
    const accountKey = id ? `account:${id}` : `${method}:${identifier || legacyUsername}`;
    const releaseIp = reserveAttempt(`login:${request.socket.remoteAddress}`, 40);
    let releaseAccount;
    try {
      releaseAccount = reserveAttempt(`login:${accountKey}`, 8);
    } catch (error) {
      releaseIp();
      throw error;
    }

    let credentials = id ? findCredentials.get(id) : undefined;
    const verified = await verifyPassword(body.password, credentials);
    if (!id || !verified.matched) throw invalidLogin();
    let hash = null;
    if (verified.needsUpgrade) {
      hash = await hashPassword(body.password);
      // A simultaneous login can already have upgraded the legacy hash.
      const latest = findCredentials.get(id);
      if (!sameCredentials(latest, credentials)) {
        if (!(await verifyPassword(body.password, latest)).matched) throw invalidLogin();
        credentials = latest;
        hash = null;
      }
    }
    const { account, cookie } = accountTransaction(db, () => {
      if (!sameCredentials(findCredentials.get(id), credentials)) throw invalidLogin();
      if (hash) upgradePassword.run(hash, id);
      return { account: findAccount.get(id), cookie: issueSession(request, id, body.remember === true) };
    });
    releaseIp();
    releaseAccount();
    sendJson(response, 200, { user: ownerAccount(account) }, { 'Set-Cookie': cookie });
  }

  async function changePassword(request, response) {
    const session = accountFromSession(request);
    if (!session) throw new HttpError(401, 'Hãy đăng nhập để đổi mật khẩu.');
    if (!session.has_password) throw new HttpError(409, 'Tài khoản này đăng nhập qua nhà cung cấp bên ngoài.');

    const body = await readJson(request, 8192);
    const fields = {};
    if (!validPassword(body.currentPassword)) fields.currentPassword = 'Hãy nhập mật khẩu hiện tại.';
    if (!validPassword(body.newPassword)) fields.newPassword = 'Mật khẩu mới cần có 8–128 ký tự.';
    else if (body.newPassword === body.currentPassword) fields.newPassword = 'Hãy chọn mật khẩu mới khác mật khẩu hiện tại.';
    if (!body.confirmPassword) fields.confirmPassword = 'Hãy nhập lại mật khẩu mới.';
    else if (body.confirmPassword !== body.newPassword) fields.confirmPassword = 'Hai mật khẩu mới chưa giống nhau.';
    validateFields(fields);

    const release = reserveAttempt(`change-password:${session.id}`, 8);
    const credentials = findCredentials.get(session.id);
    if (!(await verifyPassword(body.currentPassword, credentials)).matched) {
      const message = 'Mật khẩu hiện tại chưa đúng.';
      throw new HttpError(401, message, { currentPassword: message });
    }
    const hash = await hashPassword(body.newPassword);
    const { account, cookie } = accountTransaction(db, () => {
      if (accountFromSession(request)?.id !== session.id || !sameCredentials(findCredentials.get(session.id), credentials)) {
        throw new HttpError(409, 'Phiên đăng nhập đã thay đổi. Hãy tải lại trang và thử lại.');
      }
      updatePassword.run(hash, Date.now(), session.id);
      deleteAccountSessions.run(session.id);
      return { account: findAccount.get(session.id), cookie: issueSession(request, session.id, session.remember === 1) };
    });
    release();
    sendJson(response, 200, { user: ownerAccount(account) }, { 'Set-Cookie': cookie });
  }

  const routes = new Map([
    ['/api/auth/register', { method: 'POST', handle: register }],
    ['/api/auth/login', { method: 'POST', handle: login }],
    ['/api/auth/change-password', { method: 'POST', handle: changePassword }],
    ['/api/auth/session', { method: 'GET', handle: (request, response) => {
      const account = accountFromSession(request);
      sendJson(response, 200, { user: account ? ownerAccount(account) : null });
    } }],
    ['/api/auth/logout', { method: 'POST', handle: (request, response) => {
      revokeSession(request);
      sendJson(response, 200, { user: null }, { 'Set-Cookie': sessionCookie('', 0, usesHttps(request)) });
    } }],
  ]);

  async function handle(request, response, url) {
    const route = routes.get(url.pathname);
    if (!route) return false;
    if (request.method !== route.method) {
      sendJson(response, 405, { error: 'Phương thức yêu cầu chưa phù hợp.' }, { Allow: route.method });
      return true;
    }

    await route.handle(request, response);
    return true;
  }

  return { handle, authenticate, openSocialSession };
}

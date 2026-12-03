import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { createReadStream, mkdirSync, realpathSync } from 'node:fs';
import { createServer, get } from 'node:http';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { DatabaseSync } from 'node:sqlite';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { createAccountsApi } from './src/account-server.mjs';
import { HttpError, sendJson } from './src/api-http.mjs';
import { createClassroomApi } from './src/classroom-server.mjs';
import { createSocialLogin, isSocialCallback } from './src/social-login.mjs';
import { createSocialProviders } from './src/social-providers.mjs';

const publicDirectory = new URL('./public/', import.meta.url);

const files = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['styles.css', 'text/css; charset=utf-8'],
  ['library.css', 'text/css; charset=utf-8'],
  ['exam.css', 'text/css; charset=utf-8'],
  ['app.js', 'text/javascript; charset=utf-8'],
  ['data.js', 'text/javascript; charset=utf-8'],
  ['library.js', 'text/javascript; charset=utf-8'],
  ['exam.js', 'text/javascript; charset=utf-8'],
  ['profiles.js', 'text/javascript; charset=utf-8'],
  ['profiles.css', 'text/css; charset=utf-8'],
  ['account.js', 'text/javascript; charset=utf-8'],
  ['account-register.css', 'text/css; charset=utf-8'],
  ['student-dashboard.css', 'text/css; charset=utf-8'],
  ['student-dashboard-data.js', 'text/javascript; charset=utf-8'],
  ['student-dashboard-panels.js', 'text/javascript; charset=utf-8'],
  ['student-dashboard.js', 'text/javascript; charset=utf-8'],
  ['live-classes.js', 'text/javascript; charset=utf-8'],
  ['live-classes.css', 'text/css; charset=utf-8'],
  ['reference-home.css', 'text/css; charset=utf-8'],
  ['reference-header.css', 'text/css; charset=utf-8'],
  ['reference-header.js', 'text/javascript; charset=utf-8'],
  ['reference-carousels.js', 'text/javascript; charset=utf-8'],
  ['hero-study.jpg', 'image/jpeg']
]);

const assetTypes = new Map([
  ['avif', 'image/avif'], ['gif', 'image/gif'], ['ico', 'image/x-icon'],
  ['jpg', 'image/jpeg'], ['jpeg', 'image/jpeg'], ['png', 'image/png'],
  ['svg', 'image/svg+xml'], ['webp', 'image/webp'], ['ttf', 'font/ttf'],
  ['woff', 'font/woff'], ['woff2', 'font/woff2']
]);

const host = '127.0.0.1';
const port = Number(process.env.BANDSTEP_PORT ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new RangeError('Cổng Bandstep phải nằm trong khoảng 1 đến 65535.');
}
const trustedOrigins = new Map([
  [`${host}:${port}`, `http://${host}:${port}`],
  [`localhost:${port}`, `http://localhost:${port}`],
]);
if (port === 80) {
  trustedOrigins.set(host, `http://${host}`);
  trustedOrigins.set('localhost', 'http://localhost');
}

const storageDirectory = process.env.BANDSTEP_DATA_DIR
  ? resolve(process.env.BANDSTEP_DATA_DIR)
  : fileURLToPath(new URL('./.bandstep-data', import.meta.url));
const address = `http://${host}:${port}`;
const service = 'bandstep-ielts';
const openAfterStart = process.platform === 'win32' && process.argv.includes('--open');
const managedStartup = process.argv.includes('--managed-startup');
let services;

function canonicalPath(path) {
  let fullPath = resolve(path);
  try {
    fullPath = realpathSync.native(fullPath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return process.platform === 'win32' ? fullPath.toLowerCase() : fullPath;
}

const instance = createHash('sha256')
  .update(JSON.stringify([canonicalPath(fileURLToPath(new URL('.', import.meta.url))), canonicalPath(storageDirectory)]))
  .digest('hex');

function initializeServices() {
  mkdirSync(storageDirectory, { recursive: true });
  try {
    process.loadEnvFile(join(storageDirectory, 'social-login.env'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  let httpsHost;
  if (process.env.BANDSTEP_HTTPS_ORIGIN) {
    const configured = new URL(process.env.BANDSTEP_HTTPS_ORIGIN);
    if (configured.protocol !== 'https:' || configured.username || configured.password || configured.pathname !== '/'
      || configured.search || configured.hash || trustedOrigins.has(configured.host)) {
      throw new Error('BANDSTEP_HTTPS_ORIGIN phải là một địa chỉ HTTPS riêng, chỉ gồm tên miền và cổng nếu có.');
    }
    httpsHost = configured.host;
    trustedOrigins.set(httpsHost, configured.origin);
  }

  const database = new DatabaseSync(join(storageDirectory, 'bandstep.sqlite'));
  try {
    database.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 2500;');
    const accounts = createAccountsApi(database, httpsHost);
    const classrooms = createClassroomApi(database, accounts.authenticate);
    const socialLogin = createSocialLogin(createSocialProviders(), accounts.openSocialSession);
    return { database, accounts, classrooms, socialLogin };
  } catch (error) {
    database.close();
    throw error;
  }
}

async function handleApi(request, response, url) {
  const origin = request.headers.origin;
  if ((origin && origin !== url.origin) || (request.headers['sec-fetch-site'] === 'cross-site' && !isSocialCallback(request, url))) {
    throw new HttpError(403, 'Hãy mở chức năng này trên website Bandstep của bạn.');
  }

  if (url.pathname === '/api/health' && url.origin === new URL(address).origin) {
    if (request.method !== 'GET') {
      sendJson(response, 405, { error: 'Phương thức yêu cầu chưa phù hợp.' }, { Allow: 'GET' });
      return;
    }
    sendJson(response, 200, { service, instance, pid: process.pid, managedStartup });
    return;
  }
  if (await services.socialLogin(request, response, url)) return;
  if (await services.accounts.handle(request, response, url)) return;
  if (await services.classrooms.handle(request, response, url)) return;
  sendJson(response, 404, { error: 'Không tìm thấy chức năng này.' });
}

function serveStatic(request, response, pathname) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const filename = pathname === '/' ? 'index.html' : pathname.slice(1);
  const asset = filename.match(/^assets\/(?:reference|__header|__library)\/[a-z0-9_.-]+\.([a-z0-9]+)$/i);
  const contentType = files.get(filename) ?? assetTypes.get(asset?.[1].toLowerCase());
  if (!contentType) {
    response.writeHead(404).end('Không tìm thấy nội dung.');
    return;
  }

  const stream = createReadStream(new URL(filename, publicDirectory));
  stream.once('error', () => response.writeHead(404).end('Không tìm thấy nội dung.'));
  stream.once('open', () => {
    const headers = { 'Content-Type': contentType, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' };
    if (asset?.[1] === 'svg') headers['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
    response.writeHead(200, headers);
    if (request.method === 'HEAD') {
      stream.destroy();
      response.end();
    } else {
      stream.pipe(response);
    }
  });
}

const server = createServer(async (request, response) => {
  const requestHost = request.headers.host?.toLowerCase();
  const requestOrigin = trustedOrigins.get(requestHost);
  if (!requestOrigin) {
    response.writeHead(403).end('Địa chỉ này chỉ mở trên máy đang chạy Bandstep.');
    return;
  }

  try {
    const url = new URL(request.url ?? '/', requestOrigin);
    if (url.origin !== new URL(requestOrigin).origin) {
      response.writeHead(400).end('Địa chỉ yêu cầu không hợp lệ.');
      return;
    }
    if (!services) {
      sendJson(response, 503, { error: 'Bandstep đang khởi động.' });
      return;
    }
    if (url.pathname.startsWith('/api/')) {
      await handleApi(request, response, url);
    } else {
      serveStatic(request, response, url.pathname);
    }
  } catch (error) {
    if (response.headersSent || response.destroyed) return;
    if (error instanceof HttpError) {
      const body = { error: error.message };
      if (error.fieldErrors) body.fieldErrors = error.fieldErrors;
      const headers = Number.isInteger(error.retryAfter) && error.retryAfter > 0
        ? { 'Retry-After': error.retryAfter } : {};
      sendJson(response, error.status, body, headers);
    } else {
      console.error('Lỗi máy chủ Bandstep:', error);
      sendJson(response, 500, { error: 'Máy chủ gặp lỗi. Hãy thử lại sau giây lát.' });
    }
  }
});

function openBrowser() {
  if (!openAfterStart) return;
  execFile('rundll32.exe', ['url.dll,FileProtocolHandler', address], { windowsHide: true }, error => {
    if (error) console.log(`Mở ${address} trong trình duyệt để dùng Bandstep.`);
  });
}

function checkHealth() {
  return new Promise(resolve => {
    const request = get(`${address}/api/health`, { agent: false, signal: AbortSignal.timeout(650) }, response => {
      if (response.statusCode !== 200) {
        response.resume();
        resolve(response.statusCode === 503 ? 'starting' : 'other');
        return;
      }
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => {
        body += chunk;
        if (body.length > 1024) {
          resolve('other');
          response.destroy();
        }
      });
      response.on('end', () => {
        try {
          const result = JSON.parse(body);
          resolve(result?.service === service && result.instance === instance
            && Number.isSafeInteger(result.pid) && result.pid > 0 ? 'running' : 'other');
        } catch {
          resolve('other');
        }
      });
      response.on('error', () => resolve('starting'));
    });
    request.on('error', () => resolve('starting'));
  });
}

async function isAlreadyRunning() {
  const deadline = Date.now() + 3000;
  do {
    const status = await checkHealth();
    if (status !== 'starting') return status === 'running';
    if (Date.now() < deadline) await delay(150);
  } while (Date.now() < deadline);
  return false;
}

function installShutdown() {
  let closing = false;
  let input;
  function shutdown() {
    if (closing) return;
    closing = true;
    if (input) {
      input.close();
      process.stdin.destroy();
    }
    server.close(error => {
      try {
        services.database.close();
      } catch (databaseError) {
        error ??= databaseError;
      }
      if (error) {
        console.error(`Không thể dừng Bandstep: ${error.message}`);
        process.exitCode = 1;
      }
    });
  }
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  if (managedStartup) {
    input = createInterface({ input: process.stdin, terminal: false });
    input.on('line', line => { if (line === 'stop') shutdown(); });
    input.once('close', shutdown);
  }
}

async function start() {
  try {
    const listening = once(server, 'listening');
    server.listen(port, host);
    await listening;
  } catch (error) {
    if (error.code !== 'EADDRINUSE') throw error;
    if (!await isAlreadyRunning()) {
      throw new Error(`Cổng ${port} đã được sử dụng bởi một ứng dụng hoặc bản Bandstep khác.`);
    }
    console.log(`Bandstep IELTS đã chạy tại ${address}`);
    openBrowser();
    return;
  }

  try {
    services = initializeServices();
  } catch (error) {
    server.close();
    throw error;
  }
  installShutdown();
  console.log(`Bandstep IELTS đang chạy cục bộ tại ${address}`);
  openBrowser();
}

if (process.argv.includes('--describe-instance')) {
  console.log(JSON.stringify({ service, instance, address }));
} else {
  try {
    await start();
  } catch (error) {
    console.error(`Không thể khởi động Bandstep: ${error.message}`);
    process.exitCode = 1;
  }
}

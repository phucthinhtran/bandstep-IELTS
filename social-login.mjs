import { randomBytes, timingSafeEqual } from 'node:crypto';
import { HttpError, sendJson } from './api-http.mjs';

const providerNames = ['google', 'facebook', 'wechat'];
const routePattern = /^\/api\/auth\/social\/(google|facebook|wechat)\/(start|callback)$/;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const statePattern = /^[a-f0-9]{64}$/;
const pendingLifetime = 600;
const pendingLimit = 256;
const destinationPattern = /^(?:lop-truc-tuyen(?:\/(?:Listening|Reading|Writing|Speaking))?|(?:lop|phong)\/[1-9]\d*|tao-lop)$/;

function randomToken() {
  return randomBytes(32).toString('base64url');
}

function redirect(response, location, cookies = []) {
  response.writeHead(303, {
    Location: location,
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    ...(cookies.length ? { 'Set-Cookie': cookies } : {}),
  }).end();
}

function errorLocation(code, attempt) {
  const route = attempt?.mode === 'register' ? 'dang-ky' : 'dang-nhap';
  const destination = attempt?.destination;
  return `/?social_error=${code}#${route}${destination ? `/${encodeURIComponent(destination)}` : ''}`;
}

function attemptCookie(provider, token, secure, maxAge = pendingLifetime) {
  return `bandstep_oauth_${provider}=${token}; Path=/api/auth/social/${provider}/callback; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

export function isSocialCallback(request, url) {
  return request.method === 'GET' && routePattern.exec(url.pathname)?.[2] === 'callback'
    && (!request.headers['sec-fetch-mode'] || request.headers['sec-fetch-mode'] === 'navigate')
    && (!request.headers['sec-fetch-dest'] || request.headers['sec-fetch-dest'] === 'document');
}

export function createSocialLogin(providers, createSession) {
  const pending = new Map();

  function start(request, response, url, provider, providerName) {
    const site = request.headers['sec-fetch-site'];
    if (site && site !== 'same-origin' && site !== 'none') {
      throw new HttpError(403, 'Hãy mở trang đăng nhập trên Bandstep.');
    }
    const requestedDestination = url.searchParams.get('destination') ?? '';
    const destination = requestedDestination.length < 128 && destinationPattern.test(requestedDestination)
      ? requestedDestination : '';
    const mode = url.searchParams.get('mode') === 'register' ? 'register' : 'login';
    if (!provider?.allowsOrigin(url.origin)) {
      redirect(response, errorLocation('unconfigured', { mode, destination }));
      return;
    }

    const now = Date.now();
    for (const [state, attempt] of pending) {
      if (attempt.expiresAt <= now) pending.delete(state);
    }
    if (pending.size >= pendingLimit) {
      redirect(response, errorLocation('service', { mode, destination }));
      return;
    }

    const state = randomBytes(32).toString('hex');
    const browserToken = randomToken();
    const attempt = {
      mode, destination, browserToken, providerName, origin: url.origin,
      verifier: randomToken(), nonce: randomToken(), expiresAt: now + pendingLifetime * 1000,
      redirectUri: `${url.origin}/api/auth/social/${providerName}/callback`,
    };
    let authorizationUrl;
    try {
      authorizationUrl = provider.authorizationUrl({ ...attempt, state });
    } catch {
      redirect(response, errorLocation('service', attempt));
      return;
    }
    pending.set(state, attempt);
    redirect(response, authorizationUrl, [attemptCookie(providerName, browserToken, url.protocol === 'https:')]);
  }

  async function callback(request, response, url, provider, providerName) {
    const states = url.searchParams.getAll('state');
    const state = states[0] ?? '';
    const attempt = states.length === 1 && statePattern.test(state) ? pending.get(state) : undefined;
    const browserToken = (request.headers.cookie ?? '').split(';')
      .map(cookie => cookie.trim()).find(cookie => cookie.startsWith(`bandstep_oauth_${providerName}=`))?.split('=')[1];
    if (!attempt || attempt.origin !== url.origin || attempt.providerName !== providerName
      || !tokenPattern.test(browserToken ?? '')
      || !timingSafeEqual(Buffer.from(browserToken), Buffer.from(attempt.browserToken))) {
      redirect(response, errorLocation('expired'));
      return;
    }

    pending.delete(state);
    const cleared = attemptCookie(providerName, '', url.protocol === 'https:', 0);
    const failure = code => redirect(response, errorLocation(code, attempt), [cleared]);
    if (attempt.expiresAt <= Date.now()) return failure('expired');
    if (!provider?.allowsOrigin(url.origin)) return failure('unconfigured');

    const error = url.searchParams.get('error');
    const code = url.searchParams.get('code');
    if (error) return failure(error === 'access_denied' ? 'cancelled' : 'service');
    if (!code) return failure('cancelled');
    if (code.length > 4096 || url.searchParams.getAll('code').length !== 1) return failure('expired');

    try {
      const identity = await provider.verify({ ...attempt, code });
      const session = createSession(request, providerName, provider.identityNamespace, identity);
      redirect(response, `/#${attempt.destination || 'ho-so'}`, [cleared, session]);
    } catch {
      failure('service');
    }
  }

  return async function handle(request, response, url) {
    const isStatus = url.pathname === '/api/auth/social/providers';
    const route = routePattern.exec(url.pathname);
    if (!isStatus && !route) return false;
    if (request.method !== 'GET') {
      sendJson(response, 405, { error: 'Phương thức yêu cầu chưa phù hợp.' }, { Allow: 'GET' });
      return true;
    }
    if (isStatus) {
      const enabled = providerNames.map(name => [name, providers.get(name)?.allowsOrigin(url.origin) === true]);
      sendJson(response, 200, { providers: Object.fromEntries(enabled) });
      return true;
    }

    const [, providerName, action] = route;
    const provider = providers.get(providerName);
    if (action === 'start') start(request, response, url, provider, providerName);
    else if (isSocialCallback(request, url)) await callback(request, response, url, provider, providerName);
    else throw new HttpError(403, 'Hãy mở trang đăng nhập trên Bandstep.');
    return true;
  };
}

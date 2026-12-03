import { createHash, createHmac, createPublicKey, verify as verifySignature } from 'node:crypto';

const googleKeyUrl = 'https://www.googleapis.com/oauth2/v3/certs';
const googleIssuers = ['https://accounts.google.com', 'accounts.google.com'];
const loopbackHosts = new Set(['127.0.0.1', 'localhost']);
const subjectPattern = /^[\x21-\x7e]{1,255}$/;
const jwtSegmentPattern = /^[A-Za-z0-9_-]+$/;

function withQuery(endpoint, params, fragment = '') {
  const url = new URL(endpoint);
  url.search = new URLSearchParams(params).toString();
  url.hash = fragment;
  return url.href;
}

function providerFailure() {
  return new Error('Không xác thực được thông tin từ nhà cung cấp đăng nhập.');
}

function isHttps(origin) {
  return URL.parse(origin)?.protocol === 'https:';
}

function acceptsGoogleOrigin(origin) {
  const url = URL.parse(origin);
  return url?.protocol === 'https:' || (url?.protocol === 'http:' && loopbackHosts.has(url.hostname));
}

function acceptsWeChatOrigin(origin) {
  const url = URL.parse(origin);
  return url?.protocol === 'https:' && /\.[a-z][a-z0-9-]*$/i.test(url.hostname);
}

function isNonemptyString(value) {
  return typeof value === 'string' && value.length > 0;
}

function isSubject(value) {
  return typeof value === 'string' && subjectPattern.test(value);
}

function providerJson(fetchRequest) {
  return async function request(url, options) {
    try {
      const response = await fetchRequest(url, {
        ...options,
        redirect: 'error',
        signal: AbortSignal.timeout(8_000)
      });
      if (!response.ok) throw providerFailure();
      const data = await response.json();
      if (!data || typeof data !== 'object' || Array.isArray(data) || data.error) throw providerFailure();
      return { data, headers: response.headers };
    } catch {
      throw providerFailure();
    }
  };
}

function parseJwt(token) {
  if (!isNonemptyString(token) || token.length > 16_384) throw providerFailure();
  const parts = token.split('.');
  if (parts.length !== 3 || !parts.every(part => jwtSegmentPattern.test(part))) throw providerFailure();
  const [encodedHeader, encodedClaims, encodedSignature] = parts;
  try {
    return {
      header: JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8')),
      claims: JSON.parse(Buffer.from(encodedClaims, 'base64url').toString('utf8')),
      signingInput: Buffer.from(`${encodedHeader}.${encodedClaims}`),
      signature: Buffer.from(encodedSignature, 'base64url')
    };
  } catch {
    throw providerFailure();
  }
}

function googleProvider(clientId, clientSecret, request) {
  let cachedKeys = [];
  let expiresAt = 0;

  async function getKey(id) {
    if (Date.now() >= expiresAt) {
      const { data, headers } = await request(googleKeyUrl);
      if (!Array.isArray(data.keys)) throw providerFailure();
      const maxAge = Number(headers.get('cache-control')?.match(/(?:^|,\s*)max-age=(\d+)/i)?.[1]) || 0;
      const age = Number(headers.get('age')) || 0;
      cachedKeys = data.keys;
      expiresAt = Date.now() + Math.max(0, Math.min(maxAge - age, 3600)) * 1000;
    }
    const key = cachedKeys.find(item => item?.kid === id && item.kty === 'RSA' && item.use === 'sig' && item.alg === 'RS256');
    if (!key) throw providerFailure();
    return key;
  }

  return {
    identityNamespace: clientId,
    allowsOrigin: acceptsGoogleOrigin,
    authorizationUrl({ redirectUri, state, verifier, nonce }) {
      return withQuery('https://accounts.google.com/o/oauth2/v2/auth', {
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid profile',
        state,
        nonce,
        code_challenge: createHash('sha256').update(verifier).digest('base64url'),
        code_challenge_method: 'S256'
      });
    },
    async verify({ redirectUri, code, verifier, nonce }) {
      const { data } = await request('https://oauth2.googleapis.com/token', {
        method: 'POST',
        body: new URLSearchParams({
          grant_type: 'authorization_code', client_id: clientId, client_secret: clientSecret,
          redirect_uri: redirectUri, code, code_verifier: verifier
        })
      });
      const { header, claims, signingInput, signature } = parseJwt(data.id_token);
      const now = Math.floor(Date.now() / 1000);
      if (header?.alg !== 'RS256' || !isNonemptyString(header.kid) || header.crit !== undefined || !claims ||
          !googleIssuers.includes(claims.iss) || claims.aud !== clientId ||
          (claims.azp !== undefined && claims.azp !== clientId) ||
          !Number.isFinite(claims.exp) || claims.exp <= now ||
          !Number.isFinite(claims.iat) || claims.iat > now + 60 ||
          (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > now + 60)) ||
          !isNonemptyString(nonce) || claims.nonce !== nonce || !isSubject(claims.sub)) {
        throw providerFailure();
      }
      const key = await getKey(header.kid);
      if (!verifySignature('RSA-SHA256', signingInput, createPublicKey({ key, format: 'jwk' }), signature)) {
        throw providerFailure();
      }
      return { subject: claims.sub, name: claims.name };
    }
  };
}

function facebookProvider(clientId, clientSecret, version, request) {
  const graphUrl = `https://graph.facebook.com/${version}`;
  return {
    identityNamespace: clientId,
    allowsOrigin: isHttps,
    authorizationUrl({ redirectUri, state }) {
      return withQuery(`https://www.facebook.com/${version}/dialog/oauth`, {
        client_id: clientId, redirect_uri: redirectUri, response_type: 'code', scope: 'public_profile', state
      });
    },
    async verify({ redirectUri, code }) {
      const { data: token } = await request(withQuery(`${graphUrl}/oauth/access_token`, {
        client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, code
      }));
      if (!isNonemptyString(token.access_token)) throw providerFailure();
      const { data } = await request(withQuery(`${graphUrl}/debug_token`, {
        input_token: token.access_token,
        access_token: `${clientId}|${clientSecret}`
      }));
      const inspected = data.data;
      if (inspected?.is_valid !== true || String(inspected.app_id) !== clientId || inspected.type !== 'USER' ||
          !isSubject(inspected.user_id)) throw providerFailure();

      const { data: profile } = await request(withQuery(`${graphUrl}/me`, {
        fields: 'id,name',
        appsecret_proof: createHmac('sha256', clientSecret).update(token.access_token).digest('hex')
      }), { headers: { Authorization: `Bearer ${token.access_token}` } });
      if (profile.id !== inspected.user_id) throw providerFailure();
      return { subject: profile.id, name: profile.name };
    }
  };
}

function weChatProvider(appId, appSecret, request) {
  return {
    identityNamespace: appId,
    allowsOrigin: acceptsWeChatOrigin,
    authorizationUrl({ redirectUri, state }) {
      return withQuery('https://open.weixin.qq.com/connect/qrconnect', {
        appid: appId, redirect_uri: redirectUri, response_type: 'code', scope: 'snsapi_login', state
      }, 'wechat_redirect');
    },
    async verify({ code }) {
      const { data: token } = await request(withQuery('https://api.weixin.qq.com/sns/oauth2/access_token', {
        appid: appId, secret: appSecret, code, grant_type: 'authorization_code'
      }));
      if (token.errcode || !isNonemptyString(token.access_token) || !isSubject(token.openid)) throw providerFailure();

      const { data: profile } = await request(withQuery('https://api.weixin.qq.com/sns/userinfo', {
        access_token: token.access_token, openid: token.openid
      }));
      if (profile.errcode || profile.openid !== token.openid) throw providerFailure();
      return { subject: token.openid, name: profile.nickname };
    }
  };
}

export function createSocialProviders(env = process.env, fetchRequest = fetch) {
  const request = providerJson(fetchRequest);
  const providers = new Map();
  const googleId = env.BANDSTEP_GOOGLE_CLIENT_ID?.trim();
  const googleSecret = env.BANDSTEP_GOOGLE_CLIENT_SECRET?.trim();
  const facebookId = env.BANDSTEP_FACEBOOK_APP_ID?.trim();
  const facebookSecret = env.BANDSTEP_FACEBOOK_APP_SECRET?.trim();
  const facebookVersion = env.BANDSTEP_FACEBOOK_GRAPH_VERSION?.trim() || 'v27.0';
  const weChatId = env.BANDSTEP_WECHAT_APP_ID?.trim();
  const weChatSecret = env.BANDSTEP_WECHAT_APP_SECRET?.trim();

  if (googleId && googleSecret) providers.set('google', googleProvider(googleId, googleSecret, request));
  if (facebookId && facebookSecret && /^v\d{1,3}\.\d{1,2}$/.test(facebookVersion)) {
    providers.set('facebook', facebookProvider(facebookId, facebookSecret, facebookVersion, request));
  }
  if (weChatId && weChatSecret) providers.set('wechat', weChatProvider(weChatId, weChatSecret, request));
  return providers;
}

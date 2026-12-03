import { argon2, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriveArgon2 = promisify(argon2);
const deriveScrypt = promisify(scrypt);
const argon2Options = { memory: 32_768, passes: 3, parallelism: 1, tagLength: 32 };
const argon2Prefix = '$argon2id$v=19$m=32768,t=3,p=1$';
const scryptOptions = { cost: 32768, blockSize: 8, parallelization: 3, maxmem: 64 * 1024 * 1024 };
const dummySalt = randomBytes(16);
const dummyHash = randomBytes(32);

function derivePassword(password, salt) {
  return deriveArgon2('argon2id', { ...argon2Options, message: password, nonce: salt });
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await derivePassword(password, salt);
  return argon2Prefix + salt.toString('base64').replace(/=+$/, '') + '$' + hash.toString('base64').replace(/=+$/, '');
}

export async function verifyPassword(password, credentials) {
  const stored = credentials?.password_hash;
  if (stored && !stored.startsWith('$') && credentials.password_salt) {
    const salt = Buffer.from(credentials.password_salt, 'base64url');
    const expected = Buffer.from(stored, 'base64url');
    const actual = await deriveScrypt(password, salt, 64, scryptOptions);
    const matched = expected.length === actual.length && timingSafeEqual(expected, actual);
    return { matched, needsUpgrade: matched };
  }

  const [encodedSalt, encodedHash] = stored?.startsWith(argon2Prefix)
    ? stored.slice(argon2Prefix.length).split('$') : [];
  const salt = encodedSalt ? Buffer.from(encodedSalt, 'base64') : dummySalt;
  const expected = encodedHash ? Buffer.from(encodedHash, 'base64') : dummyHash;
  const actual = await derivePassword(password, salt.length === 16 ? salt : dummySalt);
  const matched = expected.length === actual.length && timingSafeEqual(expected, actual);
  return { matched: Boolean(encodedSalt && encodedHash && salt.length === 16 && matched), needsUpgrade: false };
}

/* Access control for The AI Agent Playbook (/learn/ai).

   Environment (Worker > Settings > Variables and Secrets, type "Secret"):
     PLAYBOOK_PASSWORD        the shared access password customers receive after purchase
     PLAYBOOK_SESSION_SECRET  a long random string used only to sign session cookies
   Optional binding (wrangler.jsonc "ratelimits"):
     PLAYBOOK_LOGIN_LIMITER   Workers Rate Limiting binding for password attempts

   The password is only ever compared here, on the server. A successful login sets an
   HttpOnly, Secure, SameSite=Lax session cookie holding an expiry and an HMAC signature.
   The signature also covers a fingerprint of the current password, so changing
   PLAYBOOK_PASSWORD signs every existing session out. Nothing secret is stored in the
   cookie, and no protected content ever lives in the public static assets. */

export const COOKIE = '__Host-dcj_playbook';
export const SESSION_DAYS = 30;
const ATTEMPTS_PER_MINUTE = 5;

const enc = new TextEncoder();

function b64url(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

async function sha256Hex(text) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text)));
  return [...d].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function isConfigured(env) {
  return Boolean(env && env.PLAYBOOK_PASSWORD && env.PLAYBOOK_SESSION_SECRET && String(env.PLAYBOOK_SESSION_SECRET).length >= 32);
}

/* Constant-time password check: both values are HMACed with the session secret first,
   so the comparison always runs over two 32-byte digests. */
export async function passwordMatches(env, candidate) {
  if (!isConfigured(env) || typeof candidate !== 'string' || !candidate || candidate.length > 200) return false;
  const [a, b] = await Promise.all([
    hmac(env.PLAYBOOK_SESSION_SECRET, 'pw:' + candidate),
    hmac(env.PLAYBOOK_SESSION_SECRET, 'pw:' + env.PLAYBOOK_PASSWORD),
  ]);
  return sameBytes(a, b);
}

async function signature(env, exp) {
  const fingerprint = (await sha256Hex('playbook:' + env.PLAYBOOK_PASSWORD)).slice(0, 24);
  return b64url(await hmac(env.PLAYBOOK_SESSION_SECRET, `v1.${exp}.${fingerprint}`));
}

export async function createSessionCookie(env, now = Date.now()) {
  const exp = Math.floor(now / 1000) + SESSION_DAYS * 86400;
  const value = `v1.${exp}.${await signature(env, exp)}`;
  return `${COOKIE}=${value}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}

export function clearSessionCookie() {
  return `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

function readCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

export async function hasValidSession(request, env, now = Date.now()) {
  if (!isConfigured(env)) return false;
  const raw = readCookie(request, COOKIE);
  const m = /^v1\.(\d{9,11})\.([A-Za-z0-9_-]{43})$/.exec(raw);
  if (!m) return false;
  const exp = Number(m[1]);
  if (exp * 1000 <= now) return false;
  const expected = await signature(env, exp);
  return sameBytes(enc.encode(expected), enc.encode(m[2]));
}

/* Password attempts: the Workers Rate Limiting binding when it is configured, plus a
   per-isolate fallback so attempts are still limited if the binding is missing. */
const memory = new Map();
function memoryLimit(key, now) {
  const windowStart = now - 60_000;
  const hits = (memory.get(key) || []).filter((t) => t > windowStart);
  hits.push(now);
  memory.set(key, hits);
  if (memory.size > 5000) memory.clear();
  return hits.length <= ATTEMPTS_PER_MINUTE;
}

export async function allowAttempt(request, env, now = Date.now()) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = 'playbook-login:' + ip;
  const local = memoryLimit(key, now);
  if (env && env.PLAYBOOK_LOGIN_LIMITER && typeof env.PLAYBOOK_LOGIN_LIMITER.limit === 'function') {
    try {
      const { success } = await env.PLAYBOOK_LOGIN_LIMITER.limit({ key });
      return success && local;
    } catch (_) { /* fall back to the in-memory limit */ }
  }
  return local;
}

export function _resetMemoryLimiterForTests() { memory.clear(); }

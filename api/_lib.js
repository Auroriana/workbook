// Shared helpers for Vercel API routes. Files starting with "_" are not exposed as routes.
const crypto = require('crypto');

const ROOT = 'ataraxia';
const EMAIL_SUFFIX = '@ataraxia.app';

let adminMod = null;
let customFb = null;

function fb() {
  if (customFb) return customFb;
  if (!adminMod) adminMod = require('firebase-admin');
  if (!adminMod.apps.length) {
    const raw = (process.env.FIREBASE_SERVICE_ACCOUNT || '').trim();
    if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
    const databaseURL = (process.env.FIREBASE_DATABASE_URL || '').trim();
    if (!databaseURL) throw new Error('FIREBASE_DATABASE_URL is not set');
    const sa = JSON.parse(raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8'));
    adminMod.initializeApp({
      credential: adminMod.credential.cert(sa),
      databaseURL,
    });
  }
  return adminMod;
}

const ref = p => fb().database().ref(ROOT + '/' + p);
const mail = u => u + EMAIL_SUFFIX;
const normUser = s => {
  s = String(s || '').trim().toLowerCase();
  return /^[a-z0-9_-]{3,24}$/.test(s) ? s : '';
};

// Constant-time string comparison (hashes both inputs to fixed 32-byte digests first).
const safeEq = (a, b) => {
  const h = x => crypto.createHash('sha256').update(String(x)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (status, message) => { throw new HttpError(status, message); };

// In-memory fallback throttle (used only if RTDB is temporarily unreachable).
const hits = new Map();
function limitedMemory(key, max, windowMs) {
  const now = Date.now();
  const a = (hits.get(key) || []).filter(t => now - t < windowMs);
  if (a.length >= max) { hits.set(key, a); return true; }
  a.push(now);
  hits.set(key, a);
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (!v.length || now - v[v.length - 1] > windowMs) hits.delete(k);
    }
  }
  return false;
}

// Distributed windowed rate limiter backed by Firebase RTDB transactions.
async function rateLimit(key, max, windowMs) {
  const bucket = Math.floor(Date.now() / windowMs);
  const id = crypto.createHash('sha256').update(String(key)).digest('hex').slice(0, 32);
  try {
    let blocked = false;
    const tx = await ref(`ratelimit/${id}`).transaction(cur => {
      if (cur && cur.w === bucket) {
        if (cur.n >= max) { blocked = true; return undefined; }
        blocked = false;
        return { w: bucket, n: cur.n + 1 };
      }
      blocked = false;
      return { w: bucket, n: 1 };
    });
    return !tx.committed || blocked;
  } catch (e) {
    return limitedMemory(key, max, windowMs);
  }
}

const ip = req => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim() || 'unknown';

async function authenticate(token) {
  if (typeof token !== 'string' || !token) fail(401, 'Sign in again.');
  let decoded;
  try {
    decoded = await fb().auth().verifyIdToken(token);
  } catch (e) {
    fail(401, 'Session expired. Sign in again.');
  }
  const email = String(decoded.email || '');
  if (!email.endsWith(EMAIL_SUFFIX)) fail(403, 'Unsupported account.');
  return { uid: decoded.uid, username: email.slice(0, -EMAIL_SUFFIX.length) };
}

// CORS is open so a locally-opened single HTML file can call /api; access is gated by tokens or MASTER_KEY.
function handler(fn, opts = {}) {
  return async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); }
      catch (e) { return res.status(400).json({ error: 'Invalid JSON request body.' }); }
    }
    if (body == null) body = {};
    if (typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Request body must be a JSON object.' });
    }

    const sendFail = (code, error) => res.status(code).json({ error });
    try {
      const me = opts.auth ? await authenticate(body.token) : null;
      const out = await fn(req, res, body, sendFail, me);
      if (out !== undefined && !res.writableEnded) res.status(200).json(out);
    } catch (e) {
      if (e instanceof HttpError) return sendFail(e.status, e.message);
      console.error(e);
      if (!res.writableEnded) sendFail(500, 'Server error. Check the function logs on Vercel.');
    }
  };
}

function _setFbForTesting(mockFb) {
  customFb = mockFb || null;
  hits.clear();
}

module.exports = {
  fb,
  ref,
  mail,
  EMAIL_SUFFIX,
  normUser,
  safeEq,
  HttpError,
  fail,
  rateLimit,
  limitedMemory,
  ip,
  authenticate,
  handler,
  _setFbForTesting,
};

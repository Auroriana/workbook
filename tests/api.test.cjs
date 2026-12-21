const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const lib = require('../api/_lib');
const keyHandler = require('../api/key');
const signupHandler = require('../api/signup');
const resetHandler = require('../api/reset');
const mediaHandler = require('../api/media');

// Minimal in-memory Firebase Admin mock supporting RTDB get/set/update/remove/transaction and Auth methods.
function createMockFirebase() {
  const tree = {};
  const users = new Map();
  let uidSeq = 1;
  const revoked = [];

  function split(p) { return String(p || '').split('/').filter(Boolean); }
  function getAt(p) {
    let cur = tree;
    for (const k of split(p)) {
      if (cur == null || typeof cur !== 'object' || !(k in cur)) return null;
      cur = cur[k];
    }
    return cur === undefined ? null : structuredClone(cur);
  }
  function setAt(p, val) {
    const parts = split(p);
    if (!parts.length) return;
    let cur = tree;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {};
      cur = cur[k];
    }
    const leaf = parts[parts.length - 1];
    if (val === null || val === undefined) delete cur[leaf];
    else cur[leaf] = structuredClone(val);
  }
  function makeSnap(val, key = null) {
    return {
      key,
      val: () => (val === undefined ? null : structuredClone(val)),
      exists: () => val !== null && val !== undefined,
      forEach(cb) {
        if (val && typeof val === 'object') {
          for (const [k, v] of Object.entries(val)) cb(makeSnap(v, k));
        }
      },
    };
  }
  function makeRef(p) {
    return {
      async get() { return makeSnap(getAt(p), split(p).at(-1) || null); },
      async set(val) { setAt(p, val); },
      async remove() { setAt(p, null); },
      async update(upd) {
        for (const [k, v] of Object.entries(upd)) setAt(p + '/' + k, v);
      },
      async transaction(fn) {
        // Simulate Firebase RTDB's optimistic local-null then server-retry behavior cleanly
        const current = getAt(p);
        const next = fn(current);
        if (next === undefined) return { committed: false, snapshot: makeSnap(current) };
        setAt(p, next);
        return { committed: true, snapshot: makeSnap(next) };
      },
    };
  }

  return {
    tree,
    users,
    revoked,
    database: () => ({ ref: p => makeRef(p) }),
    auth: () => ({
      async createUser({ email, password }) {
        if (users.has(email)) {
          const e = new Error('exists'); e.code = 'auth/email-already-exists'; throw e;
        }
        const u = { uid: 'uid_' + (uidSeq++), email, password };
        users.set(email, u);
        return u;
      },
      async getUserByEmail(email) {
        const u = users.get(email);
        if (!u) { const e = new Error('not found'); e.code = 'auth/user-not-found'; throw e; }
        return u;
      },
      async updateUser(uid, patch) {
        for (const u of users.values()) if (u.uid === uid) Object.assign(u, patch);
      },
      async revokeRefreshTokens(uid) { revoked.push(uid); },
      async verifyIdToken(tok) {
        if (tok === 'valid-alice') return { uid: 'uid_alice', email: 'alice@ataraxia.app' };
        if (tok === 'valid-bob') return { uid: 'uid_bob', email: 'bob@ataraxia.app' };
        if (tok === 'foreign-user') return { uid: 'uid_x', email: 'someone@example.com' };
        throw new Error('invalid token');
      },
    }),
  };
}

async function invoke(fn, { method = 'POST', body = {}, headers = {} } = {}) {
  const resHeaders = {};
  let statusCode = 200;
  let payload = null;
  let ended = false;
  const req = { method, body, headers: { 'x-forwarded-for': '10.0.0.1', ...headers }, socket: { remoteAddress: '10.0.0.1' } };
  const res = {
    get writableEnded() { return ended; },
    setHeader(k, v) { resHeaders[k.toLowerCase()] = v; },
    status(c) { statusCode = c; return this; },
    json(d) { payload = d; ended = true; return this; },
    end() { ended = true; return this; },
  };
  await fn(req, res);
  return { status: statusCode, headers: resHeaders, body: payload };
}

let mockFb;
const origMaster = process.env.MASTER_KEY;

beforeEach(() => {
  mockFb = createMockFirebase();
  lib._setFbForTesting(mockFb);
  // 20-character alphanumeric MASTER_KEY specifically tests regression of the old recovery-code collision bug
  process.env.MASTER_KEY = 'ABCD1234EFGH5678IJKL';
});

afterEach(() => {
  lib._setFbForTesting(null);
  if (origMaster === undefined) delete process.env.MASTER_KEY;
  else process.env.MASTER_KEY = origMaster;
});

test('handler enforces POST, handles OPTIONS, and returns 400 on malformed JSON', async () => {
  const opt = await invoke(keyHandler, { method: 'OPTIONS' });
  assert.equal(opt.status, 204);
  assert.equal(opt.headers['access-control-allow-origin'], '*');

  const get = await invoke(keyHandler, { method: 'GET' });
  assert.equal(get.status, 405);

  const badJson = await invoke(keyHandler, { body: '{not valid json' });
  assert.equal(badJson.status, 400);
  assert.match(badJson.body.error, /Invalid JSON/);

  const arrBody = await invoke(keyHandler, { body: [1, 2, 3] });
  assert.equal(arrBody.status, 400);
});

test('/api/key validates MASTER_KEY and enforces distributed rate limit', async () => {
  const ok = await invoke(keyHandler, { body: { key: process.env.MASTER_KEY } });
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, { ok: true });

  const bad = await invoke(keyHandler, { body: { key: 'wrong-key' } });
  assert.equal(bad.status, 403);

  // Exhaust remaining 8 attempts in the 10-req window (2 already used above)
  for (let i = 0; i < 8; i++) {
    const r = await invoke(keyHandler, { body: { key: 'wrong-' + i } });
    assert.equal(r.status, 403);
  }
  const throttled = await invoke(keyHandler, { body: { key: process.env.MASTER_KEY } });
  assert.equal(throttled.status, 429);
});

test('/api/signup creates accounts, rejects duplicates, and validates input', async () => {
  const derivedPw = 'A'.repeat(44);
  const badUser = await invoke(signupHandler, { body: { key: process.env.MASTER_KEY, username: 'x', password: derivedPw } });
  assert.equal(badUser.status, 400);

  const badPw = await invoke(signupHandler, { body: { key: process.env.MASTER_KEY, username: 'alice', password: 'short' } });
  assert.equal(badPw.status, 400);

  const created = await invoke(signupHandler, { body: { key: process.env.MASTER_KEY, username: 'Alice', password: derivedPw } });
  assert.equal(created.status, 200);
  assert.deepEqual(created.body, { ok: true });
  assert.equal(mockFb.users.has('alice@ataraxia.app'), true);

  const dup = await invoke(signupHandler, { body: { key: process.env.MASTER_KEY, username: 'alice', password: derivedPw } });
  assert.equal(dup.status, 409);
});

test('/api/reset works with a 20-char alphanumeric MASTER_KEY and revokes refresh tokens', async () => {
  const pw1 = 'A'.repeat(44), pw2 = 'B'.repeat(44);
  await invoke(signupHandler, { body: { key: process.env.MASTER_KEY, username: 'alice', password: pw1 } });

  const wrong = await invoke(resetHandler, { body: { username: 'alice', key: 'WRONGKEY000000000000', password: pw2 } });
  assert.equal(wrong.status, 403);

  // Supports both `key` and legacy `code` fields with a 20-char alphanumeric MASTER_KEY
  const reset = await invoke(resetHandler, { body: { username: 'alice', key: process.env.MASTER_KEY, password: pw2 } });
  assert.equal(reset.status, 200);
  assert.equal(mockFb.users.get('alice@ataraxia.app').password, pw2);
  assert.equal(mockFb.revoked.length, 1);

  const legacyField = await invoke(resetHandler, { body: { username: 'alice', code: process.env.MASTER_KEY, password: pw1 } });
  assert.equal(legacyField.status, 200);
  assert.equal(mockFb.users.get('alice@ataraxia.app').password, pw1);
});

test('/api/media enforces auth, early payload bounds, WebP magic bytes, and atomic concurrent delete', async () => {
  // Auth checks
  assert.equal((await invoke(mediaHandler, { body: { action: 'list' } })).status, 401);
  assert.equal((await invoke(mediaHandler, { body: { action: 'list', token: 'foreign-user' } })).status, 403);

  // Oversized base64 string rejected early with 413
  const huge = 'A'.repeat(450000);
  assert.equal((await invoke(mediaHandler, { body: { action: 'upload', token: 'valid-alice', data: huge, name: 'big.webp' } })).status, 413);

  // Non-WebP bytes rejected with 415
  const notWebp = Buffer.alloc(64, 0x41).toString('base64');
  assert.equal((await invoke(mediaHandler, { body: { action: 'upload', token: 'valid-alice', data: notWebp, name: 'bad.png' } })).status, 415);

  // Valid minimal RIFF....WEBP header (64 bytes)
  const webpBuf = Buffer.alloc(64, 0);
  webpBuf.write('RIFF', 0, 'latin1');
  webpBuf.write('WEBP', 8, 'latin1');
  const validB64 = webpBuf.toString('base64');

  const up1 = await invoke(mediaHandler, { body: { action: 'upload', token: 'valid-alice', data: validB64, name: 'shot1.webp' } });
  assert.equal(up1.status, 200);
  assert.equal(up1.body.size, 64);

  const up2 = await invoke(mediaHandler, { body: { action: 'upload', token: 'valid-alice', data: validB64, name: 'shot2.webp' } });
  assert.equal(up2.status, 200);

  const listBefore = await invoke(mediaHandler, { body: { action: 'list', token: 'valid-alice' } });
  assert.equal(listBefore.body.images.length, 2);

  // Cross-user delete rejected with 403
  const bobDel = await invoke(mediaHandler, { body: { action: 'delete', token: 'valid-bob', key: up1.body.key } });
  assert.equal(bobDel.status, 403);

  // Concurrent double-delete of up1 must decrement usage ONCE (from 128 -> 64, never 0!)
  const [d1, d2] = await Promise.all([
    invoke(mediaHandler, { body: { action: 'delete', token: 'valid-alice', key: up1.body.key } }),
    invoke(mediaHandler, { body: { action: 'delete', token: 'valid-alice', key: up1.body.key } }),
  ]);
  assert.equal(d1.status, 200);
  assert.equal(d2.status, 200);

  const owner = up1.body.key.split('/')[0];
  assert.equal(mockFb.tree.ataraxia.media.usage[owner], 64);
  assert.equal((await invoke(mediaHandler, { body: { action: 'get', token: 'valid-alice', key: up1.body.key } })).status, 404);
});

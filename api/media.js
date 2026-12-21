/* POST /api/media — compressed page images stored in Firebase Realtime Database.
   Layout:  ataraxia/media/blobs/<owner>/<id>  base64 WebP     (read on demand, one image per request)
            ataraxia/media/index/<owner>/<id>  { name, size, at }  (small, listed in the storage manager)
            ataraxia/media/usage/<owner>       bytes used
   The key is "<owner>/<id>": 64 hex + 48 hex (unguessable). Only the owner can list or delete. */
const crypto = require('crypto');
const { ref, handler, fail } = require('./_lib');

const MAX_IMAGE = 300 * 1024;                    // per image, after compression
const MAX_B64_LEN = Math.ceil(MAX_IMAGE * 4 / 3) + 4;
const QUOTA = 5 * 1024 * 1024;                   // per account
const KEY_RE = /^([a-f0-9]{64})\/([a-f0-9]{48})$/;
const ownerOf = uid => crypto.createHash('sha256').update('ataraxia-media:' + uid).digest('hex');
const cleanName = s => String(s || 'image').replace(/[\u0000-\u001f<>]/g, '').slice(0, 80) || 'image';

function parseKey(key) {
  const m = KEY_RE.exec(typeof key === 'string' ? key : '');
  if (!m) fail(400, 'Invalid image key.');
  return { owner: m[1], id: m[2] };
}

const actions = {
  async upload({ data, name }, me) {
    if (typeof data !== 'string' || !data.length) fail(400, 'Invalid image data.');
    if (data.length > MAX_B64_LEN) fail(413, 'Image is over 300 KB after compression.');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data)) fail(400, 'Invalid image data.');
    const bytes = Buffer.from(data, 'base64');
    const size = bytes.length;
    if (size > MAX_IMAGE) fail(413, 'Image is over 300 KB after compression.');
    if (size < 32 || bytes.toString('latin1', 0, 4) !== 'RIFF' || bytes.toString('latin1', 8, 12) !== 'WEBP') {
      fail(415, 'Only WebP images are accepted.');
    }

    const owner = ownerOf(me.uid);
    const id = crypto.randomBytes(24).toString('hex');
    // Reserve space first so parallel uploads cannot overshoot the quota.
    let overshoot = false;
    const reserved = await ref(`media/usage/${owner}`).transaction(n => {
      const next = (Number(n) || 0) + size;
      if (next > QUOTA) { overshoot = true; return undefined; }
      overshoot = false;
      return next;
    });
    if (!reserved.committed || overshoot) {
      fail(413, 'Cloud image storage is full (5 MB). Delete some images from the storage manager.');
    }
    try {
      await ref('media').update({
        [`blobs/${owner}/${id}`]: data,
        [`index/${owner}/${id}`]: { name: cleanName(name), size, at: Date.now() },
      });
    } catch (e) {
      await ref(`media/usage/${owner}`).transaction(n => Math.max(0, (Number(n) || 0) - size));
      throw e;
    }
    return { key: `${owner}/${id}`, size };
  },

  async get({ key }) {
    const { owner, id } = parseKey(key);
    const v = (await ref(`media/blobs/${owner}/${id}`).get()).val();
    if (!v) fail(404, 'Image no longer exists.');
    return { data: v };
  },

  async list(_, me) {
    const owner = ownerOf(me.uid);
    const out = [];
    (await ref(`media/index/${owner}`).get()).forEach(c => {
      const v = c.val();
      out.push({ key: `${owner}/${c.key}`, name: v.name, size: v.size, at: v.at });
    });
    out.sort((a, b) => b.at - a.at);
    return { images: out };
  },

  async delete({ key }, me) {
    const { owner, id } = parseKey(key);
    if (owner !== ownerOf(me.uid)) fail(403, 'You can only delete your own images.');

    // Atomically claim the deletion via transaction on the index entry so parallel deletes never double-decrement usage.
    let existed = false;
    let deletedSize = 0;
    const tx = await ref(`media/index/${owner}/${id}`).transaction(cur => {
      if (cur === null) {
        existed = false;
        deletedSize = 0;
        return null;
      }
      existed = true;
      deletedSize = Number(cur.size) || 0;
      return null;
    });

    if (!tx.committed || !existed) return { ok: true };
    await ref(`media/blobs/${owner}/${id}`).remove();
    if (deletedSize > 0) {
      await ref(`media/usage/${owner}`).transaction(n => Math.max(0, (Number(n) || 0) - deletedSize));
    }
    return { ok: true };
  },
};

module.exports = handler((req, res, body, _fail, me) => {
  const fn = Object.prototype.hasOwnProperty.call(actions, body.action) ? actions[body.action] : null;
  if (!fn) fail(400, 'Unknown action.');
  return fn(body, me);
}, { auth: true });

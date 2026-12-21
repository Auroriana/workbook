// POST { key } -> { ok: true } if the master key matches.
const { safeEq, rateLimit, ip, handler } = require('./_lib');

module.exports = handler(async (req, res, b, fail) => {
  if (await rateLimit('key:' + ip(req), 10, 10 * 60 * 1000)) {
    return fail(429, 'Too many attempts. Try again later.');
  }
  if (!process.env.MASTER_KEY) return fail(500, 'MASTER_KEY is not set on the server.');
  if (!safeEq(b.key || '', process.env.MASTER_KEY)) return fail(403, 'Incorrect master key.');
  return { ok: true };
});

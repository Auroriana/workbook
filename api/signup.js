// POST { key, username, password } -> { ok: true }. Creates an account gated by MASTER_KEY.
const { fb, mail, normUser, safeEq, rateLimit, ip, handler } = require('./_lib');

module.exports = handler(async (req, res, b, fail) => {
  if (await rateLimit('signup:' + ip(req), 10, 10 * 60 * 1000)) {
    return fail(429, 'Too many attempts. Try again later.');
  }
  if (!process.env.MASTER_KEY) return fail(500, 'MASTER_KEY is not set on the server.');
  if (!safeEq(b.key || '', process.env.MASTER_KEY)) return fail(403, 'Incorrect master key.');

  const u = normUser(b.username);
  if (!u) return fail(400, 'Username: 3 to 24 characters, letters, numbers, _ or -.');

  const pw = String(b.password || '');
  if (pw.length < 20 || pw.length > 200) return fail(400, 'Invalid derived password.');

  try {
    await fb().auth().createUser({ email: mail(u), password: pw });
  } catch (e) {
    if (e && e.code === 'auth/email-already-exists') return fail(409, 'That username is already taken.');
    throw e;
  }
  return { ok: true };
});

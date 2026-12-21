// POST { username, key (or legacy code), password } -> { ok: true }.
// Resets the account password using MASTER_KEY and revokes existing refresh tokens.
const { fb, mail, normUser, safeEq, rateLimit, ip, handler } = require('./_lib');

module.exports = handler(async (req, res, b, fail) => {
  const bad = 'Wrong username or master key.';
  if (await rateLimit('reset-ip:' + ip(req), 10, 15 * 60 * 1000)) {
    return fail(429, 'Too many attempts. Try again later.');
  }
  if (!process.env.MASTER_KEY) return fail(500, 'MASTER_KEY is not set on the server.');

  const u = normUser(b.username);
  const raw = String(b.key !== undefined ? b.key : (b.code || ''));
  if (!u || !raw || raw.length > 200) return fail(403, bad);

  if (await rateLimit('reset-user:' + u, 5, 15 * 60 * 1000)) {
    return fail(429, 'Too many attempts. Try again later.');
  }

  const pw = String(b.password || '');
  if (pw.length < 20 || pw.length > 200) return fail(400, 'Invalid derived password.');

  if (!safeEq(raw, process.env.MASTER_KEY)) return fail(403, bad);

  const auth = fb().auth();
  let user;
  try {
    user = await auth.getUserByEmail(mail(u));
  } catch (e) {
    return fail(403, bad);
  }

  await auth.updateUser(user.uid, { password: pw });
  await auth.revokeRefreshTokens(user.uid);
  return { ok: true };
});

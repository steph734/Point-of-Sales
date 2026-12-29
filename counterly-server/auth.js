// Sessions and role checks. The token only says who someone is; their role is
// read from the users table on every request, so changing it takes effect at once.
const crypto = require('crypto');

// Set SESSION_SECRET in .env to keep people signed in across server restarts.
const secret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.SESSION_SECRET) {
  console.warn('SESSION_SECRET is not set: everyone must sign in again after a restart.');
}

const LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

const sign = (data) => crypto.createHmac('sha256', secret).update(data).digest('base64url');

function createToken(userId) {
  const data = Buffer.from(JSON.stringify({ id: userId, exp: Date.now() + LIFETIME_MS })).toString('base64url');
  return `${data}.${sign(data)}`;
}

function readToken(token) {
  const [data, signature] = String(token).split('.');
  if (!data || !signature) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  const session = JSON.parse(Buffer.from(data, 'base64url').toString());
  return session.exp > Date.now() ? session : null;
}

const publicUser = (row) => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  branchId: row.branch_id,
  role: row.role,
});

// Middleware: needs a valid token for a user who still exists.
const requireUser = (pool) => async (req, res, next) => {
  const session = readToken((req.headers.authorization || '').replace(/^Bearer /, ''));
  if (!session) return res.status(401).json({ error: 'Please sign in again.' });
  try {
    const result = await pool.query(
      'SELECT id, full_name, email, branch_id, role FROM users WHERE id = $1',
      [session.id]
    );
    if (!result.rows[0]) return res.status(401).json({ error: 'Please sign in again.' });
    req.user = publicUser(result.rows[0]);
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not check your account.' });
  }
};

// Middleware: put after requireUser, e.g. requireRole('inventory_manager').
const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ error: 'Your role does not have access to this.' });

module.exports = { createToken, publicUser, requireUser, requireRole };

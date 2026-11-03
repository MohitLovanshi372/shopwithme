const crypto = require('node:crypto');
const User = require('../models/User');
function csrfToken(req) {
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  return req.session.csrfToken;
}
function requireCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const actual = req.get('X-CSRF-Token') || '';
  const expected = req.session && req.session.csrfToken;
  if (!expected || !/^[a-f0-9]{64}$/.test(actual) ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(actual))) {
    return res.status(403).json({ error: 'Invalid CSRF token. Refresh and retry.' });
  }
  return next();
}
async function loadUser(req, res, next) {
  try {
    req.currentUser = req.session.userId ? await User.findById(req.session.userId) : null;
    if (!req.currentUser && req.session.userId) delete req.session.userId;
    next();
  } catch (err) { next(err); }
}
const requireLogin = (req, res, next) => req.currentUser ? next() : res.status(401).json({ error: 'Sign in required.' });
const requireBuyer = (req, res, next) => req.currentUser && req.currentUser.role === 'buyer' ? next() : res.status(403).json({ error: 'Buyer account required.' });
const requireAdmin = (req, res, next) => req.currentUser && req.currentUser.role === 'admin' ? next() : res.status(403).json({ error: 'Admin access required.' });
const publicUser = u => u ? { id: String(u._id), name: u.name, email: u.email, role: u.role } : null;
module.exports = { csrfToken, requireCsrf, loadUser, requireLogin, requireBuyer, requireAdmin, publicUser };

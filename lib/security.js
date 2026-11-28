const crypto = require('node:crypto');
const User = require('../models/User');

const revokedAuthTokens = new Set();

function getSecret() {
  return process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
    ? process.env.SESSION_SECRET
    : 'shopwithme-development-session-secret-key-2026-ai-studio';
}

function createSignedCsrf() {
  const nonce = crypto.randomBytes(16).toString('hex');
  const sig = crypto
    .createHmac('sha256', getSecret())
    .update('csrf:' + nonce)
    .digest('hex')
    .slice(0, 32);
  return nonce + sig;
}

function isValidSignedCsrf(token) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return false;
  const nonce = token.slice(0, 32);
  const actualSig = token.slice(32);
  const expectedSig = crypto
    .createHmac('sha256', getSecret())
    .update('csrf:' + nonce)
    .digest('hex')
    .slice(0, 32);
  return crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(actualSig));
}

function createAuthToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({
      uid: String(userId),
      iat: Date.now(),
      jti: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSecret())
    .update('auth:' + payload)
    .digest('base64url');
  return payload + '.' + sig;
}

function verifyAuthToken(token) {
  if (!token || typeof token !== 'string' || revokedAuthTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, actualSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSecret())
    .update('auth:' + payload)
    .digest('base64url');
  if (
    expectedSig.length !== actualSig.length ||
    !crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(actualSig))
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed && parsed.uid ? String(parsed.uid) : null;
  } catch {
    return null;
  }
}

function revokeAuthToken(token) {
  if (token && typeof token === 'string') {
    revokedAuthTokens.add(token);
  }
}

function csrfToken(req) {
  if (!req.session.csrfToken) req.session.csrfToken = createSignedCsrf();
  return req.session.csrfToken;
}

function requireCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const actual = req.get('X-CSRF-Token') || '';
  if (!/^[a-f0-9]{64}$/.test(actual)) {
    return res.status(403).json({ error: 'Invalid CSRF token. Refresh and retry.' });
  }
  const expected = req.session && req.session.csrfToken;
  if (expected) {
    if (
      expected.length !== actual.length ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(actual))
    ) {
      if (!isValidSignedCsrf(actual)) {
        return res.status(403).json({ error: 'Invalid CSRF token. Refresh and retry.' });
      }
    }
    return next();
  }
  if (isValidSignedCsrf(actual)) {
    if (req.session) req.session.csrfToken = actual;
    return next();
  }
  return res.status(403).json({ error: 'Invalid CSRF token. Refresh and retry.' });
}

async function loadUser(req, res, next) {
  try {
    let userId = req.session && req.session.userId;
    if (!userId) {
      const headerToken = req.get('X-Auth-Token');
      const tokenUserId = verifyAuthToken(headerToken);
      if (tokenUserId) {
        userId = tokenUserId;
        if (req.session) req.session.userId = tokenUserId;
      }
    }
    req.currentUser = userId ? await User.findById(userId) : null;
    if (!req.currentUser && req.session && req.session.userId) delete req.session.userId;
    next();
  } catch (err) {
    next(err);
  }
}

const requireLogin = (req, res, next) =>
  req.currentUser ? next() : res.status(401).json({ error: 'Sign in required.' });
const requireAdmin = (req, res, next) =>
  req.currentUser && req.currentUser.role === 'admin'
    ? next()
    : res.status(403).json({ error: 'Admin access required.' });
const publicUser = (u) =>
  u ? { id: String(u._id), name: u.name, email: u.email, role: u.role } : null;

module.exports = {
  csrfToken,
  requireCsrf,
  loadUser,
  requireLogin,
  requireAdmin,
  publicUser,
  createAuthToken,
  revokeAuthToken,
};

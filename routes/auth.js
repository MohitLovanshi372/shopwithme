const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { clean, validEmail, validPassword } = require('../lib/validation');
const { csrfToken, publicUser, createAuthToken, revokeAuthToken } = require('../lib/security');
const router = express.Router();
const throttle = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  validate: false,
});

function rotate(req, user) {
  return new Promise((resolve, reject) => {
    if (!req.session || typeof req.session.regenerate !== 'function') {
      if (req.session) req.session.userId = String(user._id);
      return resolve();
    }
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = String(user._id);
      resolve();
    });
  });
}

router.get('/csrf', (req, res) => res.json({ csrfToken: csrfToken(req) }));
router.get('/me', (req, res) => res.json({ user: publicUser(req.currentUser) }));

router.post('/register', throttle, async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const mail = clean(email).toLowerCase();
    if (!clean(name) || clean(name).length < 2 || clean(name).length > 60 || !validEmail(mail) || !validPassword(password)) {
      return res.status(400).json({ error: 'Provide a display name (2–60 chars), valid email, and password of at least 6 characters.' });
    }
    if (await User.exists({ email: mail })) return res.status(409).json({ error: 'Email already registered. Please sign in instead.' });
    const user = await User.create({
      name: clean(name),
      email: mail,
      passwordHash: await bcrypt.hash(password, 10),
      role: 'buyer',
    });
    await rotate(req, user);
    return res.status(201).json({
      user: publicUser(user),
      csrfToken: csrfToken(req),
      authToken: createAuthToken(user._id),
    });
  } catch (err) {
    if (err?.code === 11000) return res.status(409).json({ error: 'Email already registered. Please sign in instead.' });
    next(err);
  }
});

router.post('/login', throttle, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const mail = clean(email).toLowerCase();
    if (!validEmail(mail) || typeof password !== 'string') {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const user = await User.findOne({ email: mail }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    await rotate(req, user);
    return res.json({
      user: publicUser(user),
      csrfToken: csrfToken(req),
      authToken: createAuthToken(user._id),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res, next) => {
  revokeAuthToken(req.get('X-Auth-Token'));
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('shopwithme.sid', { path: '/' });
    return res.json({ ok: true });
  });
});

module.exports = router;

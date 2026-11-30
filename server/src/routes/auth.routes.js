const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

router.post('/login', async (req, res, next) => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD_HASH, JWT_SECRET } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD_HASH || !JWT_SECRET) {
    return res.status(503).json({
      error: 'Authentication is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH, and JWT_SECRET.',
    });
  }

  const email = typeof req.body?.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
  const password = typeof req.body?.password === 'string'
    ? req.body.password
    : '';

  try {
    const passwordMatches = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
    if (email !== ADMIN_EMAIL.trim().toLowerCase() || !passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { role: 'admin' },
      JWT_SECRET,
      {
        subject: ADMIN_EMAIL.trim().toLowerCase(),
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      }
    );
    res.json({ token });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

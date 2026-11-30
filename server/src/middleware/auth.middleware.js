/** Verifies an admin JWT from the Authorization header. */
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  if (!process.env.JWT_SECRET) {
    return res.status(503).json({
      error: 'Authentication is not configured. Set JWT_SECRET in the server environment.',
    });
  }

  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Administrator access is required.' });
    }
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

module.exports = authMiddleware;

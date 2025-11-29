// server/middleware/middleware_auth.js
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

module.exports = function (req, res, next) {
  const auth = req.headers.authorization;

  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = auth.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Attach decoded payload to req.user
    req.user = decoded;

    // Optional: enforce only admin access
    if (decoded.role && decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: admin access only' });
    }

    next();
  } catch (err) {
    console.error('JWT Error:', err.message);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

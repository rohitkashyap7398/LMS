const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'lms_super_secret_2024';

const auth = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access token required' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

module.exports = { auth, JWT_SECRET };

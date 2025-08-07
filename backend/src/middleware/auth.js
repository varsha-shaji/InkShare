// Example: backend/src/middleware/auth.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// Session-based authentication
export const sessionAuth = async (req, res, next) => {
  if (req.session && req.session.user && req.session.user.id) {
    try {
      const user = await User.findById(req.session.user.id).select('-password');
      if (!user) {
        return res.status(401).json({ message: 'Unauthorized: User not found.' });
      }
      req.user = user;
      next();
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  } else {
    res.status(401).json({ message: 'Unauthorized: No session found.' });
  }
};

// Role-based authorization
export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions.' });
  }
  next();
};
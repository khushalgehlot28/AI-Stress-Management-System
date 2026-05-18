import { validationResult } from 'express-validator';
import { verifyJwt } from '../utils/jwt.js';

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Authorization token missing.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyJwt(token, process.env.JWT_ACCESS_SECRET);
    req.user = { id: payload.id, email: payload.email, role: payload.role };
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid or expired authorization token.' });
  }
};

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, error: errors.array()[0].msg });
  }
  next();
};

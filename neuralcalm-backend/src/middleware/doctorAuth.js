import { verifyJwt } from '../utils/jwt.js';

export const verifyDoctor = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Authorization token missing.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyJwt(token, process.env.JWT_ACCESS_SECRET);
    if (payload.role !== 'doctor') {
      return res.status(403).json({ success: false, error: 'Doctor access required.' });
    }
    req.user = { id: payload.id, email: payload.email, role: payload.role };
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid or expired authorization token.' });
  }
};

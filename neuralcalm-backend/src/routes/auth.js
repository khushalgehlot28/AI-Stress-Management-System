import express from 'express';
import rateLimit from 'express-rate-limit';
import { body } from 'express-validator';
import * as authController from '../controllers/authController.js';
import { validateRequest, verifyToken } from '../middleware/auth.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts, try again later.' }
});

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').isStrongPassword({ minLength: 8 }).withMessage('Password must be at least 8 characters long.' )
  ],
  validateRequest,
  authController.registerUser
);

router.post(
  '/verify-otp',
  [body('email').isEmail().withMessage('Valid email is required.'), body('otp').isLength({ min: 4, max: 4 }).withMessage('OTP must be 4 digits.')],
  validateRequest,
  authController.verifyOtp
);

router.post(
  '/login',
  loginLimiter,
  [body('email').isEmail().withMessage('Valid email is required.'), body('password').notEmpty().withMessage('Password is required.')],
  validateRequest,
  authController.loginUser
);

router.post('/refresh', authController.refreshToken);
router.post('/logout', verifyToken, authController.logoutUser);

router.post(
  '/doctor/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').isStrongPassword({ minLength: 8 }).withMessage('Password must be at least 8 characters long.'),
    body('licenseNumber').trim().notEmpty().withMessage('License number is required.'),
    body('specialization').trim().notEmpty().withMessage('Specialization is required.')
  ],
  validateRequest,
  authController.registerDoctor
);

router.post(
  '/doctor/login',
  loginLimiter,
  [body('email').isEmail().withMessage('Valid email is required.'), body('password').notEmpty().withMessage('Password is required.')],
  validateRequest,
  authController.loginDoctor
);

export default router;

import bcrypt from 'bcrypt';
import pool from '../config/database.js';
import { signJwt } from '../utils/jwt.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { sendMail } from '../config/email.js';
import { generateOtp } from '../utils/otp.js';
import * as authModel from '../models/authModel.js';

const SALT_ROUNDS = 12;

const createTokens = (user, role) => {
  const payload = { id: user.id, email: user.email, role };
  const accessToken = signJwt(payload, process.env.JWT_ACCESS_SECRET, process.env.JWT_ACCESS_EXPIRE || '15m');
  const refreshToken = signJwt(payload, process.env.JWT_REFRESH_SECRET, process.env.JWT_REFRESH_EXPIRE || '7d');
  return { accessToken, refreshToken };
};

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await authModel.findUserByEmail(email);
    if (existing) {
      return errorResponse(res, 'Email already registered.', 409);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const otpCode = generateOtp();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const userId = await authModel.createUser({ name, email, passwordHash, otpCode, otpExpiresAt });
    await authModel.saveOtpVerification({ userId, otpCode, purpose: 'signup', expiresAt: otpExpiresAt });

    await sendMail({
      to: email,
      subject: 'NeuralCalm OTP Verification',
      html: `<p>Your NeuralCalm verification code is <strong>${otpCode}</strong>. It expires in 10 minutes.</p>`
    });

    return successResponse(res, { message: 'Registration successful, OTP sent to email.' }, 201);
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const record = await authModel.findOtpVerification({ email, otpCode: otp });
    if (!record) {
      return errorResponse(res, 'OTP is invalid or expired.', 400);
    }

    await authModel.markOtpUsed(record.id);
    await authModel.setUserVerified(email);

    const user = await authModel.findUserByEmail(email);
    const tokens = createTokens(user, 'user');
    await authModel.saveRefreshToken(user.id, tokens.refreshToken, false);

    return successResponse(res, { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await authModel.findUserByEmail(email);
    if (!user) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }
    if (!user.is_verified) {
      return errorResponse(res, 'Account email not verified.', 403);
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    const tokens = createTokens(user, 'user');
    await authModel.saveRefreshToken(user.id, tokens.refreshToken, false);

    return successResponse(res, { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return errorResponse(res, 'Refresh token is required.', 400);
    }

    const { verifyJwt } = await import('../utils/jwt.js');
    const payload = verifyJwt(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await authModel.getUserByRefreshToken(refreshToken);
    const doctor = await authModel.getDoctorByRefreshToken(refreshToken);
    const account = user || doctor;
    if (!account || account.id !== payload.id) {
      return errorResponse(res, 'Refresh token not recognized.', 401);
    }

    const role = user ? 'user' : 'doctor';
    const tokens = createTokens(account, role);
    await authModel.saveRefreshToken(account.id, tokens.refreshToken, role === 'doctor');

    return successResponse(res, { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role === 'doctor' ? 'doctor' : 'user';
    await authModel.clearRefreshToken(userId, role === 'doctor');
    return successResponse(res, { message: 'Logout successful.' });
  } catch (error) {
    next(error);
  }
};

export const registerDoctor = async (req, res, next) => {
  try {
    const { name, email, password, licenseNumber, specialization } = req.body;
    const existing = await authModel.findDoctorByEmail(email);
    if (existing) {
      return errorResponse(res, 'Email already registered for a doctor.', 409);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const doctorId = await authModel.createDoctor({ name, email, passwordHash, licenseNumber, specialization });
    await sendMail({
      to: email,
      subject: 'NeuralCalm Doctor Registration',
      html: `<p>Your doctor account has been created. You may now verify your login credentials.</p>`
    });

    return successResponse(res, { message: 'Doctor registration successful.' }, 201);
  } catch (error) {
    next(error);
  }
};

export const loginDoctor = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const doctor = await authModel.findDoctorByEmail(email);
    if (!doctor) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    const validPassword = await bcrypt.compare(password, doctor.password_hash);
    if (!validPassword) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    const tokens = createTokens(doctor, 'doctor');
    await authModel.saveRefreshToken(doctor.id, tokens.refreshToken, true);

    return successResponse(res, { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, doctor: { id: doctor.id, name: doctor.name, email: doctor.email, specialization: doctor.specialization } });
  } catch (error) {
    next(error);
  }
};

import pool from '../config/database.js';

export const findUserByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

export const createUser = async ({ name, email, passwordHash, otpCode, otpExpiresAt }) => {
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, otp_code, otp_expires_at) VALUES (?, ?, ?, ?, ?)',
    [name, email, passwordHash, otpCode, otpExpiresAt]
  );
  return result.insertId;
};

export const setUserVerified = async (email) => {
  await pool.query('UPDATE users SET is_verified = TRUE, otp_code = NULL, otp_expires_at = NULL WHERE email = ?', [email]);
};

export const saveRefreshToken = async (userId, refreshToken, isDoctor = false) => {
  const table = isDoctor ? 'doctors' : 'users';
  await pool.query(`UPDATE ${table} SET refresh_token = ? WHERE id = ?`, [refreshToken, userId]);
};

export const getUserByRefreshToken = async (token) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE refresh_token = ?', [token]);
  return rows[0];
};

export const getDoctorByRefreshToken = async (token) => {
  const [rows] = await pool.query('SELECT * FROM doctors WHERE refresh_token = ?', [token]);
  return rows[0];
};

export const findDoctorByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM doctors WHERE email = ?', [email]);
  return rows[0];
};

export const createDoctor = async ({ name, email, passwordHash, licenseNumber, specialization }) => {
  const [result] = await pool.query(
    'INSERT INTO doctors (name, email, password_hash, license_number, specialization) VALUES (?, ?, ?, ?, ?)',
    [name, email, passwordHash, licenseNumber, specialization]
  );
  return result.insertId;
};

export const clearRefreshToken = async (userId, isDoctor = false) => {
  const table = isDoctor ? 'doctors' : 'users';
  await pool.query(`UPDATE ${table} SET refresh_token = NULL WHERE id = ?`, [userId]);
};

export const saveOtpVerification = async ({ userId, otpCode, purpose, expiresAt }) => {
  await pool.query(
    'INSERT INTO otp_verifications (user_id, otp_code, purpose, expires_at) VALUES (?, ?, ?, ?)',
    [userId, otpCode, purpose, expiresAt]
  );
};

export const findOtpVerification = async ({ email, otpCode }) => {
  const [rows] = await pool.query(
    'SELECT v.* FROM otp_verifications v JOIN users u ON v.user_id = u.id WHERE u.email = ? AND v.otp_code = ? AND v.expires_at >= NOW() AND v.is_used = FALSE ORDER BY v.created_at DESC LIMIT 1',
    [email, otpCode]
  );
  return rows[0];
};

export const markOtpUsed = async (id) => {
  await pool.query('UPDATE otp_verifications SET is_used = TRUE WHERE id = ?', [id]);
};

export const getUserById = async (id) => {
  const [rows] = await pool.query('SELECT id, name, email, is_verified, created_at FROM users WHERE id = ?', [id]);
  return rows[0];
};

export const getDoctorById = async (id) => {
  const [rows] = await pool.query('SELECT id, name, email, license_number, specialization, is_verified, created_at FROM doctors WHERE id = ?', [id]);
  return rows[0];
};

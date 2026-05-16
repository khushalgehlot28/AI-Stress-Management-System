import pool from '../config/database.js';

export const saveAnalysis = async ({ userId, score, stressLevel, notes, heartRate, recommendations }) => {
  const [result] = await pool.query(
    'INSERT INTO stress_analyses (user_id, score, stress_level, notes, heart_rate, recommendations) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, score, stressLevel, notes || null, heartRate || null, JSON.stringify(recommendations)]
  );
  return result.insertId;
};

export const getAnalysisHistory = async ({ userId, page = 1, pageSize = 10 }) => {
  const offset = (page - 1) * pageSize;
  const [rows] = await pool.query(
    'SELECT id, score, stress_level, notes, heart_rate, recommendations, created_at FROM stress_analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [userId, pageSize, offset]
  );
  return rows;
};

export const getAnalysisById = async (id, userId) => {
  const [rows] = await pool.query(
    'SELECT id, score, stress_level, notes, heart_rate, recommendations, created_at FROM stress_analyses WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return rows[0];
};

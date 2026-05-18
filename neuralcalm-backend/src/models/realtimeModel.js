import pool from '../config/database.js';

export const createSession = async ({ userId, heartRate, stressLevel }) => {
  const [result] = await pool.query(
    'INSERT INTO realtime_sessions (user_id, heart_rate, stress_level) VALUES (?, ?, ?)',
    [userId, heartRate || null, stressLevel || null]
  );
  return result.insertId;
};

export const updateSession = async ({ sessionId, userId, updates }) => {
  const updateKeys = Object.keys(updates);
  if (updateKeys.length === 0) return;

  const setClause = updateKeys.map((key) => `${key} = ?`).join(', ');
  const values = updateKeys.map((key) => updates[key]);
  values.push(sessionId, userId);

  await pool.query(`UPDATE realtime_sessions SET ${setClause} WHERE id = ? AND user_id = ?`, values);
};

export const getActiveSession = async (userId) => {
  const [rows] = await pool.query(
    'SELECT * FROM realtime_sessions WHERE user_id = ? ORDER BY started_at DESC LIMIT 1',
    [userId]
  );
  return rows[0];
};

export const getTrends = async (userId, days) => {
  const [rows] = await pool.query(
    'SELECT DATE(started_at) AS day, AVG(overall_score) AS avg_overall FROM realtime_sessions WHERE user_id = ? AND started_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY) GROUP BY DATE(started_at) ORDER BY day ASC',
    [userId, Number(days)]
  );
  return rows;
};

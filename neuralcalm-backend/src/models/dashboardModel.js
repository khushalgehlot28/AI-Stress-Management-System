import pool from '../config/database.js';

export const getLatestAnalysis = async (userId) => {
  const [rows] = await pool.query(
    'SELECT score, stress_level, heart_rate, created_at FROM stress_analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
    [userId]
  );
  return rows[0];
};

export const getLatestSession = async (userId) => {
  const [rows] = await pool.query(
    'SELECT heart_rate, stress_level, overall_score, started_at FROM realtime_sessions WHERE user_id = ? ORDER BY started_at DESC LIMIT 1',
    [userId]
  );
  return rows[0];
};

export const getWeeklyTrend = async (userId) => {
  const [rows] = await pool.query(
    'SELECT DATE(created_at) as day, AVG(score) as avg_score FROM stress_analyses WHERE user_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) GROUP BY DATE(created_at) ORDER BY day ASC',
    [userId]
  );
  return rows;
};

export const getSessionsCompleted = async (userId) => {
  const [rows] = await pool.query(
    'SELECT COUNT(*) AS total FROM realtime_sessions WHERE user_id = ? AND overall_score IS NOT NULL',
    [userId]
  );
  return rows[0]?.total || 0;
};

export const getRecentActivity = async (userId) => {
  const [rows] = await pool.query(
    'SELECT id, score AS value, stress_level AS type, created_at AS timestamp, "analysis" AS category FROM stress_analyses WHERE user_id = ? UNION ALL SELECT id, overall_score AS value, stress_level AS type, started_at AS timestamp, "session" AS category FROM realtime_sessions WHERE user_id = ? ORDER BY timestamp DESC LIMIT 5',
    [userId, userId]
  );
  return rows;
};

export const getTrendData = async (userId) => {
  const [rows] = await pool.query(
    'SELECT DATE(created_at) as day, AVG(score) as avg_stress FROM stress_analyses WHERE user_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) GROUP BY DATE(created_at) ORDER BY day ASC',
    [userId]
  );
  return rows;
};

import pool from '../config/database.js';

export const getMonthlyReport = async (userId, month) => {
  const [rows] = await pool.query('SELECT * FROM monthly_reports WHERE user_id = ? AND month = ?', [userId, month]);
  return rows[0];
};

export const upsertMonthlyReport = async ({ userId, month, avgStress, avgHeartRate, analysisCount, improvementRate, bestDay, worstDay, consistencyScore, dailyData }) => {
  const [rows] = await pool.query(
    'INSERT INTO monthly_reports (user_id, month, avg_stress, avg_heart_rate, analysis_count, improvement_rate, best_day, worst_day, consistency_score, daily_data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE avg_stress = VALUES(avg_stress), avg_heart_rate = VALUES(avg_heart_rate), analysis_count = VALUES(analysis_count), improvement_rate = VALUES(improvement_rate), best_day = VALUES(best_day), worst_day = VALUES(worst_day), consistency_score = VALUES(consistency_score), daily_data = VALUES(daily_data), created_at = NOW()',
    [userId, month, avgStress, avgHeartRate, analysisCount, improvementRate, bestDay, worstDay, consistencyScore, JSON.stringify(dailyData)]
  );
  return rows;
};

export const getMonthAnalyses = async (userId, month) => {
  const [rows] = await pool.query(
    'SELECT score, heart_rate, DATE(created_at) AS day FROM stress_analyses WHERE user_id = ? AND DATE_FORMAT(created_at, "%Y-%m") = ?',
    [userId, month]
  );
  return rows;
};

export const getMonthSessions = async (userId, month) => {
  const [rows] = await pool.query(
    'SELECT overall_score, heart_rate, DATE(started_at) AS day FROM realtime_sessions WHERE user_id = ? AND DATE_FORMAT(started_at, "%Y-%m") = ?',
    [userId, month]
  );
  return rows;
};

// Used by monthly generator (improvement_rate).
export const getAvgStressForMonthByYM = async ({ userId, ym }) => {
  // avg_stress is AVG(score * 10) for stress_analyses
  const [rows] = await pool.query(
    `SELECT AVG(score * 10) AS avg_stress
     FROM stress_analyses
     WHERE user_id = ? AND DATE_FORMAT(created_at, "%Y-%m") = ?`,
    [userId, ym]
  );
  return rows[0]?.avg_stress ?? 0;
};


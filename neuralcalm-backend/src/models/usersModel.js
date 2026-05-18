import pool from '../config/database.js';

// Note: schema doesn't include an is_active column. We treat "active" as:
// users that are verified (is_verified = TRUE) and have at least one stress_analyses
// or realtime_sessions record.
export const getActiveUsersForMonthlyReports = async () => {
  const [rows] = await pool.query(
    `SELECT DISTINCT u.id
     FROM users u
     LEFT JOIN stress_analyses sa ON sa.user_id = u.id
     LEFT JOIN realtime_sessions rs ON rs.user_id = u.id
     WHERE u.is_verified = TRUE
       AND (sa.id IS NOT NULL OR rs.id IS NOT NULL)`
  );

  return rows.map((r) => r.id);
};


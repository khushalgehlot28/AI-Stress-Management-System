import pool from '../config/database.js';

export const getPatientsWithLatestStress = async () => {
  const [rows] = await pool.query(
    `SELECT u.id, u.name, u.email, u.created_at, sa.score AS latest_score, sa.stress_level AS latest_stress, sa.created_at AS latest_analysis_at
      FROM users u
      LEFT JOIN stress_analyses sa ON sa.user_id = u.id
      AND sa.created_at = (
        SELECT MAX(created_at) FROM stress_analyses WHERE user_id = u.id
      )
      ORDER BY u.name ASC`
  );
  return rows;
};

export const getPatientById = async (patientId) => {
  const [patientRows] = await pool.query('SELECT id, name, email, created_at FROM users WHERE id = ?', [patientId]);
  const [analysisRows] = await pool.query('SELECT id, score, stress_level, notes, heart_rate, recommendations, created_at FROM stress_analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT 20', [patientId]);
  const [sessionRows] = await pool.query('SELECT id, heart_rate, stress_level, facial_emotion, voice_tone, skin_tone_score, eye_contact_score, overall_score, duration_seconds, started_at FROM realtime_sessions WHERE user_id = ? ORDER BY started_at DESC LIMIT 10', [patientId]);
  return { patient: patientRows[0], analyses: analysisRows, sessions: sessionRows };
};

export const getDoctorDashboardStats = async () => {
  const [patientsRows] = await pool.query('SELECT COUNT(*) AS totalPatients FROM users');
  const [criticalRows] = await pool.query('SELECT COUNT(*) AS criticalCases FROM stress_analyses WHERE score >= 8');
  const [assessmentsRows] = await pool.query('SELECT COUNT(*) AS assessmentsDone FROM stress_analyses');
  const [reportsRows] = await pool.query('SELECT COUNT(*) AS monthlyReports FROM monthly_reports');
  return {
    totalPatients: patientsRows[0]?.totalPatients || 0,
    criticalCases: criticalRows[0]?.criticalCases || 0,
    assessmentsDone: assessmentsRows[0]?.assessmentsDone || 0,
    monthlyReports: reportsRows[0]?.monthlyReports || 0
  };
};

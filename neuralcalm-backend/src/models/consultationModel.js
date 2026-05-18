import pool from '../config/database.js';

export const getConversation = async (doctorId, patientId) => {
  const [rows] = await pool.query(
    'SELECT id, doctor_id, patient_id, sender_role, message, is_read, sent_at FROM consultations WHERE doctor_id = ? AND patient_id = ? ORDER BY sent_at ASC',
    [doctorId, patientId]
  );
  return rows;
};

export const saveConsultationMessage = async ({ doctorId, patientId, senderRole, message }) => {
  const [result] = await pool.query(
    'INSERT INTO consultations (doctor_id, patient_id, sender_role, message) VALUES (?, ?, ?, ?)',
    [doctorId, patientId, senderRole, message]
  );
  return result.insertId;
};

export const listVerifiedDoctors = async () => {
  const [rows] = await pool.query('SELECT id, name, email, license_number, specialization FROM doctors WHERE is_verified = TRUE ORDER BY name ASC');
  return rows;
};

export const getUnreadCount = async (userId) => {
  const [rows] = await pool.query('SELECT COUNT(*) AS count FROM consultations WHERE patient_id = ? AND sender_role = "doctor" AND is_read = FALSE', [userId]);
  return rows[0]?.count || 0;
};

export const markMessagesRead = async (doctorId, patientId) => {
  await pool.query('UPDATE consultations SET is_read = TRUE WHERE doctor_id = ? AND patient_id = ? AND sender_role = "doctor"', [doctorId, patientId]);
};

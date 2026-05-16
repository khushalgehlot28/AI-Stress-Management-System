import pool from '../config/database.js';

export const saveChatMessage = async ({ userId, sender, message }) => {
  const [result] = await pool.query('INSERT INTO ai_chat_messages (user_id, sender, message) VALUES (?, ?, ?)', [userId, sender, message]);
  return result.insertId;
};

export const getChatHistory = async (userId, limit = 50) => {
  const [rows] = await pool.query('SELECT id, sender, message, sent_at FROM ai_chat_messages WHERE user_id = ? ORDER BY sent_at DESC LIMIT ?', [userId, limit]);
  return rows;
};

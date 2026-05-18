USE neuralcalm_db;

INSERT INTO users (name, email, password_hash, is_verified)
VALUES
  ('John Doe', 'john.doe@example.com', '$2b$12$examplehash0000000000000000000000000000000000000000', TRUE),
  ('Jane Smith', 'jane.smith@example.com', '$2b$12$examplehash0000000000000000000000000000000000000000', TRUE),
  ('Mike Johnson', 'mike.johnson@example.com', '$2b$12$examplehash0000000000000000000000000000000000000000', TRUE),
  ('Sarah Williams', 'sarah.williams@example.com', '$2b$12$examplehash0000000000000000000000000000000000000000', TRUE),
  ('David Brown', 'david.brown@example.com', '$2b$12$examplehash0000000000000000000000000000000000000000', TRUE);

INSERT INTO doctors (name, email, password_hash, license_number, specialization, is_verified)
VALUES
  ('Dr. Robert Smith', 'robert.smith@example.com', '$2b$12$examplehash0000000000000000000000000000000000000000', 'LIC-PSY-1001', 'Psychiatry', TRUE),
  ('Dr. Emily Clarke', 'emily.clarke@example.com', '$2b$12$examplehash0000000000000000000000000000000000000000', 'LIC-PSY-1002', 'Psychology', TRUE),
  ('Dr. James Patel', 'james.patel@example.com', '$2b$12$examplehash0000000000000000000000000000000000000000', 'LIC-NEU-1003', 'Neurology', TRUE);

INSERT INTO stress_analyses (user_id, score, stress_level, notes, heart_rate, recommendations)
VALUES
  (1, 3, 'low', 'Mood is stable. Keep exercises consistent.', 68, JSON_ARRAY('Breathe deeply', 'Light walk')),
  (1, 6, 'moderate', 'Slight tension after work. Try a short meditation.', 78, JSON_ARRAY('Meditate 10 min', 'Limit screen time')),
  (2, 8, 'high', 'Elevated stress detected. Reach out to therapist.', 85, JSON_ARRAY('Schedule therapy', 'Rest breaks')),
  (3, 4, 'low', 'Routine check-in looks good.', 72, JSON_ARRAY('Hydrate', 'Keep journaling')),
  (4, 7, 'moderate', 'Focus on breathing and gentle movement.', 80, JSON_ARRAY('Guided breathing', 'Progressive muscle relaxation')),
  (5, 5, 'moderate', 'Maintain consistent sleep hygiene.', 74, JSON_ARRAY('Sleep schedule', 'Reduce caffeine')),
  (2, 9, 'high', 'Urgent follow-up recommended.', 89, JSON_ARRAY('Contact doctor', 'Avoid heavy tasks')),
  (3, 2, 'low', 'Excellent baseline stress.', 66, JSON_ARRAY('Keep routine', 'Light stretching'));

INSERT INTO realtime_sessions (user_id, heart_rate, stress_level, facial_emotion, voice_tone, skin_tone_score, eye_contact_score, overall_score, duration_seconds)
VALUES
  (1, 72, 'low', 'calm', 'steady', 0.88, 0.9, 8.5, 240),
  (2, 84, 'moderate', 'concerned', 'strained', 0.62, 0.7, 5.4, 300),
  (3, 70, 'low', 'neutral', 'balanced', 0.92, 0.95, 9.0, 210),
  (4, 79, 'moderate', 'anxious', 'uneven', 0.75, 0.78, 6.2, 270),
  (5, 88, 'high', 'stressed', 'tense', 0.55, 0.65, 4.1, 330);

INSERT INTO consultations (doctor_id, patient_id, sender_role, message, is_read)
VALUES
  (1, 1, 'patient', 'Hello Doctor, I have been feeling anxious lately.', TRUE),
  (1, 1, 'doctor', 'Hi John, tell me more about your sleep patterns.', TRUE),
  (2, 2, 'patient', 'I am having trouble concentrating at work.', TRUE),
  (2, 2, 'doctor', 'Try grounding exercises and short breaks.', FALSE),
  (3, 5, 'patient', 'My headache frequency has increased.', TRUE),
  (3, 5, 'doctor', 'Have you tried reducing screen time?', FALSE),
  (1, 4, 'patient', 'I want to discuss stress triggers.', TRUE);

INSERT INTO monthly_reports (user_id, month, avg_stress, avg_heart_rate, analysis_count, improvement_rate, best_day, worst_day, consistency_score, daily_data)
VALUES
  (1, '2026-05', 4.5, 72.5, 4, 12.0, '2026-05-03', '2026-05-18', 82.0, JSON_OBJECT('2026-05-01', 4, '2026-05-02', 5, '2026-05-03', 2)),
  (2, '2026-05', 7.5, 84.0, 3, 5.0, '2026-05-05', '2026-05-20', 68.0, JSON_OBJECT('2026-05-05', 7, '2026-05-15', 9)),
  (3, '2026-05', 3.2, 70.0, 2, 18.0, '2026-05-08', '2026-05-17', 90.0, JSON_OBJECT('2026-05-08', 3, '2026-05-17', 2)),
  (4, '2026-05', 6.8, 79.0, 3, 9.0, '2026-05-10', '2026-05-22', 74.0, JSON_OBJECT('2026-05-10', 6, '2026-05-22', 8)),
  (5, '2026-05', 5.0, 76.5, 3, 7.0, '2026-05-11', '2026-05-19', 77.0, JSON_OBJECT('2026-05-11', 5, '2026-05-19', 5)),
  (1, '2026-04', 5.0, 73.0, 3, 4.0, '2026-04-06', '2026-04-20', 80.0, JSON_OBJECT('2026-04-06', 5, '2026-04-20', 6));

INSERT INTO ai_chat_messages (user_id, sender, message)
VALUES
  (1, 'user', 'I am feeling overwhelmed today.'),
  (1, 'ai', 'I hear you. Let's focus on one small step to help you feel calmer.'),
  (2, 'user', 'How can I sleep better?'),
  (2, 'ai', 'A consistent bedtime routine and limiting screens before bed can help.'),
  (3, 'user', 'What should I do when my mind races?'),
  (3, 'ai', 'Try grounding techniques such as naming five things you can see.'),
  (4, 'user', 'I need quick stress relief tips.'),
  (4, 'ai', 'Deep breathing and a short walk can lower your stress response quickly.');

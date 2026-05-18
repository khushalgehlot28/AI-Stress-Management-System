CREATE DATABASE IF NOT EXISTS neuralcalm_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE neuralcalm_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  otp_code VARCHAR(10),
  otp_expires_at DATETIME,
  is_verified BOOLEAN DEFAULT FALSE,
  refresh_token VARCHAR(500),
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
  INDEX idx_email (email)
);

CREATE TABLE IF NOT EXISTS doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  license_number VARCHAR(50) UNIQUE NOT NULL,
  specialization VARCHAR(100),
  is_verified BOOLEAN DEFAULT FALSE,
  refresh_token VARCHAR(500),
  created_at DATETIME DEFAULT NOW(),
  INDEX idx_email (email)
);

CREATE TABLE IF NOT EXISTS otp_verifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  otp_code VARCHAR(10) NOT NULL,
  purpose VARCHAR(30) DEFAULT 'signup',
  expires_at DATETIME NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_otp (user_id, otp_code)
);

CREATE TABLE IF NOT EXISTS stress_analyses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  score TINYINT NOT NULL CHECK (score BETWEEN 0 AND 10),
  stress_level VARCHAR(20) NOT NULL,
  notes TEXT,
  heart_rate INT,
  recommendations JSON,
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, created_at)
);

CREATE TABLE IF NOT EXISTS realtime_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  heart_rate INT,
  stress_level VARCHAR(20),
  facial_emotion VARCHAR(50),
  voice_tone VARCHAR(50),
  skin_tone_score FLOAT,
  eye_contact_score FLOAT,
  overall_score FLOAT,
  duration_seconds INT,
  started_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS consultations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  patient_id INT NOT NULL,
  sender_role ENUM('doctor','patient') NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  sent_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  FOREIGN KEY (patient_id) REFERENCES users(id),
  INDEX idx_convo (doctor_id, patient_id, sent_at)
);

CREATE TABLE IF NOT EXISTS monthly_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  month VARCHAR(20) NOT NULL,
  avg_stress FLOAT NOT NULL DEFAULT 0,
  avg_heart_rate FLOAT NOT NULL DEFAULT 0,
  analysis_count INT DEFAULT 0,
  improvement_rate FLOAT DEFAULT 0,
  best_day DATE,
  worst_day DATE,
  consistency_score FLOAT DEFAULT 0,
  daily_data JSON,
  created_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_user_month (user_id, month)
);

CREATE TABLE IF NOT EXISTS ai_chat_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  sender ENUM('user','ai') NOT NULL,
  message TEXT NOT NULL,
  sent_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_chat (user_id, sent_at)
);

const Database = require("better-sqlite3");

const db = new Database("../leetcode_tracker.db"); // Opens a connection to a local database file

db.exec(`
CREATE TABLE IF NOT EXISTS user_pattern_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  question_pattern TEXT NOT NULL,
  last_question_name TEXT,
  difficulty TEXT,
  
  -- SM-2 Algorithm fields
  easiness REAL DEFAULT 2.5,
  interval INTEGER DEFAULT 0,
  repetitions INTEGER DEFAULT 0,
  next_review_date TEXT NOT NULL,
  
  -- Tracking fields
  passed INTEGER,
  time_in_minutes INTEGER,
  last_reviewed_at TEXT DEFAULT (datetime('now')),
  
  UNIQUE(user_id, question_pattern)
);

CREATE INDEX idx_next_review ON user_pattern_progress(next_review_date);
CREATE INDEX idx_user_reviews ON user_pattern_progress(user_id, next_review_date);

CREATE TABLE review_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  question_name TEXT NOT NULL,
  question_pattern TEXT NOT NULL,
  difficulty TEXT,
  passed INTEGER,
  time_in_minutes INTEGER,
  quality_score REAL,
  submission_date TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_user_history ON review_history(user_id, submission_date);
`);

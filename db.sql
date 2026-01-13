CREATE TABLE user_pattern_progress (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id VARCHAR(255) NOT NULL,
  question_pattern VARCHAR(255) NOT NULL,
  last_question_name VARCHAR(255),
  difficulty VARCHAR(50),
  
  -- SM-2 Algorithm fields
  easiness DECIMAL(3,2) DEFAULT 2.5,
  interval INT DEFAULT 0,
  repetitions INT DEFAULT 0,
  next_review_date DATE NOT NULL,
  
  -- Tracking fields
  passed BOOLEAN,
  time_in_minutes INT,
  last_reviewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE KEY unique_user_pattern (user_id, question_pattern),
  INDEX idx_next_review (next_review_date),
  INDEX idx_user_reviews (user_id, next_review_date)
);

CREATE TABLE review_history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id VARCHAR(255) NOT NULL,
  question_name VARCHAR(255) NOT NULL,
  question_pattern VARCHAR(255) NOT NULL,
  difficulty VARCHAR(50),
  passed BOOLEAN,
  time_in_minutes INT,
  quality_score DECIMAL(2,1),
  submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_user_history (user_id, submission_date)
);
```

---

## Complete Flow Summary
```
1. User submits question attempt → POST /api/submit-review
   ↓
2. Calculate quality score from (difficulty + time + passed)
   ↓
3. Run SM-2 algorithm → Get next review date
   ↓
4. Save to database (user_pattern_progress + review_history)
   ↓
5. Daily cron job checks next_review_date <= today
   ↓
6. Return list of questions to review → GET /api/reviews/today/:userId
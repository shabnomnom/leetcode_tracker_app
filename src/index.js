// plan a simple app in node/ js  where there are 3 basic functionality:
// - post request with the following info:
// - question name
// - question pattern
// - difficulty
// - failed or passed (failed if twas not solved in 45 min time tracked by the user )
// - user name uniq id
// - submission date

// post the info to a server of data,  run through a memory reputation algorithm to generate the next review date for questions

// - every day that the job runs there is a list of new questions to review for a user

// API routes with express js , js
// main algorithm works in python

const express = require("express");
const app = express();
const port = 3000;
const { calculateNextReview, calculateQuality } = require("./spacedRepAlgo");

const {
  assertValidPattern,
  assertValidDifficulty,
  getPatternInfo,
  getDifficultyInfo,
  getAllPatterns,
} = require("./schemas/questionPattern.schema.js");

const Database = require("better-sqlite3");
const db = new Database("../leetcode_tracker.db");

// Database helper methods
const dbMethods = {
  getUserPatternProgress: (userId, questionPattern) => {
    const stmt = db.prepare(`
      SELECT * FROM user_pattern_progress 
      WHERE user_id = ? AND question_pattern = ?
    `);
    return stmt.get(userId, questionPattern);
  },

  saveReview: (reviewData) => {
    const {
      userId,
      questionName,
      questionPattern,
      difficulty,
      passed,
      timeInMinutes,
      submissionDate,
      easiness,
      interval,
      repetitions,
      nextReviewDate,
    } = reviewData;

    // Calculate quality score for history
    const quality = calculateQuality(difficulty, timeInMinutes, passed);

    // Insert into review history
    const historyStmt = db.prepare(`
      INSERT INTO review_history (
        user_id, question_name, question_pattern, difficulty,
        passed, time_in_minutes, quality_score, submission_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    historyStmt.run(
      userId,
      questionName,
      questionPattern,
      difficulty,
      passed ? 1 : 0,
      timeInMinutes,
      quality,
      submissionDate
    );

    // Update or insert user pattern progress
    const progressStmt = db.prepare(`
      INSERT OR REPLACE INTO user_pattern_progress (
        user_id, question_pattern, last_question_name, difficulty,
        easiness, interval, repetitions, next_review_date,
        passed, time_in_minutes, last_reviewed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `);

    progressStmt.run(
      userId,
      questionPattern,
      questionName,
      difficulty,
      easiness,
      interval,
      repetitions,
      nextReviewDate.toISOString(),
      passed ? 1 : 0,
      timeInMinutes
    );
  },
  getUserReviewDues: (userId) => {
    const stmt = db.prepare(`
      SELECT *, 
             datetime(next_review_date) as formatted_next_review,
             CASE 
               WHEN next_review_date <= datetime('now') THEN 'DUE NOW' 
               WHEN next_review_date <= datetime('now', '+1 day') THEN 'DUE TODAY'
               WHEN next_review_date <= datetime('now', '+7 days') THEN 'DUE THIS WEEK'
               ELSE 'UPCOMING' 
             END as review_status,
             CAST((julianday(next_review_date) - julianday('now')) AS INTEGER) as days_until_due
      FROM user_pattern_progress
      WHERE user_id = ?
      ORDER BY next_review_date ASC
    `);
    return stmt.all(userId);
  },

  getUserReviewHistory: (userId) => {
    const stmt = db.prepare(`
      SELECT * FROM review_history
      WHERE user_id = ?
      ORDER BY submission_date DESC
    `);
    return stmt.all(userId);
  },
  deleteUserSubmission: (userId, submissionId) => {
    const stmt = db.prepare(`
      DELETE FROM review_history
      WHERE user_id = ? AND id = ?
    `);
    const result = stmt.run(userId, submissionId);
    return result.changes > 0;
  },
};

// Add methods to db object
Object.assign(db, dbMethods);

// express middleware that parse the res request to json
app.use(express.json());
app.get("/", (req, res) => {
  res.send("Hello World Express what!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

// POST /api/submit-review
app.post("/api/submit-review", (req, res) => {
  try {
    const {
      questionName,
      questionPattern,
      difficulty,
      passed,
      timeInMinutes, // Time taken (0-45+)
      userId,
      submissionDate,
    } = req.body;

    // Type-safe validation with helpful error messages
    if (!questionName || typeof questionName !== "string") {
      return res.status(400).json({ error: "Invalid question name" });
    }

    // Normalize and validate pattern using type-safe functions
    let normalizedPattern;
    try {
      normalizedPattern = assertValidPattern(questionPattern);
    } catch (error) {
      return res.status(400).json({
        error: error.message,
        validPatterns: getAllPatterns(),
      });
    }

    // Validate difficulty with type safety
    let normalizedDifficulty;
    try {
      normalizedDifficulty = assertValidDifficulty(difficulty);
    } catch (error) {
      return res.status(400).json({
        error: error.message,
        validDifficulties: ["easy", "medium", "hard"],
      });
    }

    if (typeof passed !== "boolean") {
      return res
        .status(400)
        .json({ error: "Invalid passed value, must be boolean" });
    }

    if (!timeInMinutes || timeInMinutes < 0) {
      return res.status(400).json({ error: "Invalid time in minutes" });
    }

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    //Get user's previous progress for this pattern if any else default values

    const previousProgress = db.getUserPatternProgress(
      userId,
      normalizedPattern
    );

    // Calculate quality score from your data
    const quality = calculateQuality(
      normalizedDifficulty,
      timeInMinutes,
      passed
    );

    // Run SM-2 algorithm
    const nextReview = calculateNextReview(
      {
        easiness: previousProgress?.easiness || 2.5,
        interval: previousProgress?.interval || 0,
        repetitions: previousProgress?.repetitions || 0,
      },
      passed,
      quality
    );

    // Save to database using normalized values
    db.saveReview({
      userId,
      questionName,
      questionPattern: normalizedPattern,
      difficulty: normalizedDifficulty,
      passed,
      timeInMinutes,
      submissionDate,
      ...nextReview, // easiness, interval, repetitions, nextReviewDate
    });

    // Get pattern and difficulty info for response
    const patternInfo = getPatternInfo(normalizedPattern);
    const difficultyInfo = getDifficultyInfo(normalizedDifficulty);

    res.json({
      success: true,
      message: passed ? "Great job!" : "Keep practicing!",
      nextReviewDate: nextReview.nextReviewDate,
      daysUntilReview: nextReview.interval,
      pattern: patternInfo ? patternInfo.name : normalizedPattern,
      difficulty: difficultyInfo ? difficultyInfo.name : normalizedDifficulty,
      quality: quality,
      normalized: {
        pattern: normalizedPattern,
        difficulty: normalizedDifficulty,
      },
    });
  } catch (error) {
    console.error("Error submitting review:", error);
    res.status(500).json({ error: "Failed to submit review" });
  }
});

// make a get request that LIST all the questions with their next due review date for a user
app.get("/api/next-reviews-due/:userId", (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const reviewDues = db.getUserReviewDues(userId);

    // Categorize the results
    const overDue = reviewDues.filter((r) => r.review_status === "OVER DUE");
    const dueToday = reviewDues.filter((r) => r.review_status === "DUE TODAY");
    const dueThisWeek = reviewDues.filter(
      (r) => r.review_status === "DUE THIS WEEK"
    );
    const upcoming = reviewDues.filter((r) => r.review_status === "UPCOMING");

    res.json({
      success: true,
      userId,
      totalQuestions: reviewDues.length,
      summary: {
        overDue: overDue.length,
        dueToday: dueToday.length,
        dueThisWeek: dueThisWeek.length,
        upcoming: upcoming.length,
      },
      reviewDues: reviewDues.map((item) => ({
        questionPattern: item.question_pattern,
        lastQuestionName: item.last_question_name,
        difficulty: item.difficulty,
        nextReviewDate: item.next_review_date,
        formattedNextReview: item.formatted_next_review,
        reviewStatus: item.review_status,
        easiness: item.easiness,
        repetitions: item.repetitions,
        interval: item.interval,
      })),
    });
  } catch (error) {
    console.error("Error fetching review dues:", error);
    res.status(500).json({ error: "Failed to fetch review dues" });
  }
});

// make a get request with list of the questions over due and due today for a user with query parameter today
app.get("/api/reviews-due/:userId", (req, res) => {
  try {
    const { userId } = req.params;
    const { today } = req.query;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const reviewDues = db.getUserReviewDues(userId);

    let filteredDues = reviewDues;
    if (today === "true") {
      filteredDues = reviewDues.filter(
        (r) => r.review_status === "DUE NOW" || r.review_status === "DUE TODAY"
      );
    }

    res.json({
      success: true,
      userId,
      totalQuestions: filteredDues.length,
      reviewDues: filteredDues.map((item) => ({
        questionPattern: item.question_pattern,
        lastQuestionName: item.last_question_name,
        difficulty: item.difficulty,
        nextReviewDate: item.next_review_date,
        formattedNextReview: item.formatted_next_review,
        reviewStatus: item.review_status,
        easiness: item.easiness,
        repetitions: item.repetitions,
        interval: item.interval,
      })),
    });
  } catch (error) {
    console.error("Error fetching review dues:", error);
    res.status(500).json({ error: "Failed to fetch review dues" });
  }
});

// make a get request that LIST all the questions with their review date history for a user
app.get("/api/review-history/:userId", (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const reviewHistory = db.getUserReviewHistory(userId);

    res.json({
      success: true,
      userId,
      reviewHistory,
    });
  } catch (error) {
    console.error("Error fetching review history:", error);
    res.status(500).json({ error: "Failed to fetch review history" });
  }
});

// DANGER make a delete request that remove a submission
app.delete(
  "/api/review/remove-submission/:userId/:submissionId",
  (req, res) => {
    try {
      const { userId, submissionId } = req.params;

      if (!userId || !submissionId) {
        return res
          .status(400)
          .json({ error: "User ID and Submission ID are required" });
      }

      const result = db.deleteUserSubmission(userId, submissionId);

      if (result) {
        res.json({
          success: true,
          message: "Submission deleted successfully",
        });
      } else {
        res.status(404).json({ error: "Submission not found" });
      }
    } catch (error) {
      console.error("Error deleting submission:", error);
      res.status(500).json({ error: "Failed to delete submission" });
    }
  }
);


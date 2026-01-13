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
const router = express.Router();
const { calculateNextReview, calculateQuality } = require("./spacedRepetition");

// POST /api/submit-review
router.post("/submit-review", async (req, res) => {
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

    // Get user's previous progress for this pattern
    const previousProgress = await db.getUserPatternProgress(
      userId,
      questionPattern
    );

    // Calculate quality score from your data
    const quality = calculateQuality(difficulty, timeInMinutes, passed);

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

    // Save to database
    await db.saveReview({
      userId,
      questionName,
      questionPattern,
      difficulty,
      passed,
      timeInMinutes,
      submissionDate,
      ...nextReview, // easiness, interval, repetitions, nextReviewDate
    });

    res.json({
      success: true,
      message: passed ? "Great job!" : "Keep practicing!",
      nextReviewDate: nextReview.nextReviewDate,
      daysUntilReview: nextReview.interval,
    });
  } catch (error) {
    console.error("Error submitting review:", error);
    res.status(500).json({ error: "Failed to submit review" });
  }
});

module.exports = router;
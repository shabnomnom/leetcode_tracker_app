/**
 * SM-2 Spaced Repetition Algorithm
 * @param {Object} reviewData - Previous review data
 * @param {number} reviewData.easiness - Easiness factor (default 2.5)
 * @param {number} reviewData.interval - Days until next review
 * @param {number} reviewData.repetitions - Consecutive successful reviews
 * @param {boolean} passed - Whether user passed (solved in < 45min)
 * @param {number} quality - Quality of recall (0-5, calculated from difficulty + time)
 * @returns {Object} Updated review parameters
 */
function calculateNextReview(reviewData, passed, quality) {
  let { easiness = 2.5, interval = 0, repetitions = 0 } = reviewData;

  if (passed) {
    // Successful review
    if (repetitions === 0) {
      interval = 1; // First success: review tomorrow
    } else if (repetitions === 1) {
      interval = 6; // Second success: review in 6 days
    } else {
      interval = Math.round(interval * easiness); // Exponential growth
    }

    repetitions++;

    // Adjust easiness factor based on quality (0-5 scale)
    easiness = easiness + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

    // Easiness can't go below 1.3
    easiness = Math.max(1.3, easiness);
  } else {
    // Failed review - reset
    repetitions = 0;
    interval = 1; // Review again tomorrow
    // Easiness factor stays the same on failure
  }

  // Calculate next review date
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return {
    easiness: Math.round(easiness * 100) / 100, // Round to 2 decimals
    interval,
    repetitions,
    nextReviewDate,
  };
}

/**
 * Convert your data (difficulty + time taken) to SM-2 quality score (0-5)
 * @param {string} difficulty - 'easy', 'medium', 'hard'
 * @param {number} timeInMinutes - Time taken to solve
 * @param {boolean} passed - Whether solved within 45min
 * @returns {number} Quality score (0-5)
 */
function calculateQuality(difficulty, timeInMinutes, passed) {
  if (!passed) {
    return 0; // Complete failure
  }

  // Base quality by difficulty
  let baseQuality;
  switch (difficulty.toLowerCase()) {
    case "easy":
      baseQuality = 5;
      break;
    case "medium":
      baseQuality = 4;
      break;
    case "hard":
      baseQuality = 3;
      break;
    default:
      baseQuality = 4;
  }

  // Adjust based on time taken (0-45 minutes)
  const timeFactor = 1 - timeInMinutes / 45;

  // If solved quickly, boost quality
  if (timeInMinutes < 15) {
    baseQuality += 0.5;
  } else if (timeInMinutes > 35) {
    baseQuality -= 0.5;
  }

  // Clamp between 3-5 for passed questions
  return Math.max(3, Math.min(5, baseQuality));
}

module.exports = { calculateNextReview, calculateQuality };

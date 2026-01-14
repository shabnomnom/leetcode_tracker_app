const cron = require("node-cron");

// Run every day at 6 AM
cron.schedule("0 6 * * *", async () => {
  console.log("Running daily review job...");

  try {
    const users = await db.getAllUsers();

    for (const user of users) {
      // Get all patterns due for review today
      const dueReviews = await db.getReviewsDueToday(user.id);

      if (dueReviews.length > 0) {
        // Send notification or email
        await sendReviewNotification(user, dueReviews);
        console.log(
          `${user.name} has ${dueReviews.length} questions to review`
        );
      }
    }

    console.log("Daily review job completed");
  } catch (error) {
    console.error("Error in daily review job:", error);
  }
});

// API endpoint to get today's reviews
router.get("/api/reviews/today/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reviews = await db.query(
      `
      SELECT * FROM user_pattern_progress
      WHERE user_id = ? 
      AND next_review_date <= ?
      ORDER BY next_review_date ASC
    `,
      [userId, today]
    );

    res.json({
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});


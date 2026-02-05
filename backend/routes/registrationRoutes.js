const express = require("express");
const Registration = require("../models/Registration");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

/**
 * Get logged-in participant's registrations
 * GET /api/registrations/my
 */
router.get(
  "/my",
  roleMiddleware(["participant"]),
  async (req, res) => {
    try {
      const participantId = req.user.userId;

      const registrations = await Registration.find({
        participant: participantId,
      })
        .populate("event", "name startDate endDate eventType status")
        .sort({ createdAt: -1 });

      res.json(registrations);
    } catch (error) {
      console.error("Fetch registrations error:", error);
      res.status(500).json({
        message: "Server error while fetching registrations",
      });
    }
  }
);

module.exports = router;

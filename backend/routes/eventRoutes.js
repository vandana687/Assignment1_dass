const express = require("express");
const Event = require("../models/Event");

const router = express.Router();
const Registration = require("../models/Registration");
const roleMiddleware = require("../middleware/roleMiddleware");


/**
 * Organizer creates an event (DRAFT)
 * POST /api/events
 */
router.post("/", async (req, res) => {
  try {
    const {
      name,
      description,
      eventType,
      eligibility,
      registrationDeadline,
      startDate,
      endDate,
      registrationLimit,
      registrationFee,
      tags,
      merchandiseDetails,
    } = req.body;

    // 1. Basic validation
    if (
      !name ||
      !description ||
      !eventType ||
      !registrationDeadline ||
      !startDate ||
      !endDate ||
      !registrationLimit
    ) {
      return res.status(400).json({
        message: "Missing required event fields",
      });
    }

    // 2. Create event in DRAFT state
    const event = new Event({
      name,
      description,
      eventType,
      eligibility,
      registrationDeadline,
      startDate,
      endDate,
      registrationLimit,
      registrationFee,
      tags,
      merchandiseDetails,
      organizer: req.user.userId, // from JWT
      status: "DRAFT",
    });

    await event.save();

    

    // 3. Response
    res.status(201).json({
      message: "Event created in draft state",
      eventId: event._id,
      status: event.status,
    });
  } catch (error) {
    console.error("Create event error:", error);
    res.status(500).json({
      message: "Server error while creating event",
    });
  }

});

/**
 * Organizer publishes an event
 * PATCH /api/events/:eventId/publish
 */
router.patch("/:eventId/publish", async (req, res) => {
  try {
    const { eventId } = req.params;

    // 1. Find event
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    // 2. Check organizer ownership
    if (event.organizer.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You are not allowed to publish this event",
      });
    }

    // 3. Check current status
    if (event.status !== "DRAFT") {
      return res.status(400).json({
        message: "Only draft events can be published",
      });
    }

    // 4. Publish event
    event.status = "PUBLISHED";
    await event.save();

    res.json({
      message: "Event published successfully",
      eventId: event._id,
      status: event.status,
    });
  } catch (error) {
    console.error("Publish event error:", error);
    res.status(500).json({
      message: "Server error while publishing event",
    });
  }
});
/**
 * Get all published events (for participants)
 * GET /api/events
 */
router.get("/", async (req, res) => {
  try {
    const events = await Event.find({ status: "PUBLISHED" })
      .populate("organizer", "firstName lastName email")
      .sort({ startDate: 1 });

    res.json(events);
  } catch (error) {
    console.error("Fetch events error:", error);
    res.status(500).json({
      message: "Server error while fetching events",
    });
  }
});


/**
 * Participant registers for an event
 * POST /api/events/:eventId/register
 */
router.post(
  "/:eventId/register",
  roleMiddleware(["participant"]),
  async (req, res) => {
    try {
      const { eventId } = req.params;
      const participantId = req.user.userId;

      // 1. Find event
      const event = await Event.findById(eventId);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      // 2. Event must be published
      if (event.status !== "PUBLISHED") {
        return res.status(400).json({
          message: "Registrations are not open for this event",
        });
      }

      // 3. Check deadline
      if (new Date() > event.registrationDeadline) {
        return res.status(400).json({
          message: "Registration deadline has passed",
        });
      }

      // 4. Check registration limit
      const registrationCount = await Registration.countDocuments({
        event: eventId,
      });

      if (registrationCount >= event.registrationLimit) {
        return res.status(400).json({
          message: "Registration limit reached",
        });
      }

      // 5. Register participant
      const registration = new Registration({
        participant: participantId,
        event: eventId,
      });

      await registration.save();

      res.status(201).json({
        message: "Successfully registered for the event",
      });
    } catch (error) {
      // Duplicate registration error
      if (error.code === 11000) {
        return res.status(400).json({
          message: "You are already registered for this event",
        });
      }

      console.error("Event registration error:", error);
      res.status(500).json({
        message: "Server error during registration",
      });
    }
  }
);



module.exports = router;

const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    // Basic details
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    eventType: {
      type: String,
      enum: ["NORMAL", "MERCHANDISE"],
      required: true,
    },

    eligibility: {
      type: String,
      default: "ALL",
    },

    registrationDeadline: {
      type: Date,
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    registrationLimit: {
      type: Number,
      required: true,
    },

    registrationFee: {
      type: Number,
      default: 0,
    },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    tags: [
      {
        type: String,
      },
    ],

    // Status & lifecycle
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ONGOING", "COMPLETED", "CLOSED"],
      default: "DRAFT",
    },

    // Merchandise-specific fields
    merchandiseDetails: {
      items: [
        {
          name: String,
          price: Number,
          stock: Number,
        },
      ],
      purchaseLimitPerUser: Number,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Event", eventSchema);

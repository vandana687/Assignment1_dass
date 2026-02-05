const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["participant", "organizer", "admin"],
      required: true,
    },

    participantType: {
      type: String,
      enum: ["IIIT", "NON_IIIT"],
      required: function () {
        return this.role === "participant";
      },
    },

    collegeOrOrg: {
      type: String,
    },

    contactNumber: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);

const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// One participant can register only once per event
registrationSchema.index({ participant: 1, event: 1 }, { unique: true });

module.exports = mongoose.model("Registration", registrationSchema);

const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();

/**
 * Admin creates organizer account
 * POST /api/admin/create-organizer
 */
router.post("/create-organizer", async (req, res) => {
  try {
    const { organizerName, email, category, description, contactNumber } =
      req.body;

    // 1. Validation
    if (!organizerName || !email || !category) {
      return res.status(400).json({
        message: "Organizer name, email, and category are required",
      });
    }

    // 2. Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "User with this email already exists",
      });
    }

    // 3. Generate random password
    const rawPassword = Math.random().toString(36).slice(-8);

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    // 5. Create organizer user
    const organizer = new User({
      firstName: organizerName,
      lastName: "Organizer",
      email,
      password: hashedPassword,
      role: "organizer",
      collegeOrOrg: category,
      contactNumber,
    });

    await organizer.save();

    // 6. Response (admin sees password)
    res.status(201).json({
      message: "Organizer account created successfully",
      organizerEmail: email,
      temporaryPassword: rawPassword,
    });
  } catch (error) {
    console.error("Create organizer error:", error);
    res.status(500).json({
      message: "Server error while creating organizer",
    });
  }
});

module.exports = router;
 
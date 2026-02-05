const express = require("express");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");


const router = express.Router();

/**
 * Participant Signup
 * POST /api/auth/signup
 */
router.post("/signup", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      participantType,
      collegeOrOrg,
      contactNumber,
    } = req.body;

    // 1. Basic validation
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !participantType
    ) {
      return res.status(400).json({
        message: "All required fields must be provided",
      });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "User with this email already exists",
      });
    }

    
    // 3. Hash password
const saltRounds = 10;
const hashedPassword = await bcrypt.hash(password, saltRounds);

//  Create new participant
const newUser = new User({
  firstName,
  lastName,
  email,
  password: hashedPassword, // ✅ hashed
  role: "participant",
  participantType,
  collegeOrOrg,
  contactNumber,
});

    // 4. Save to database
    await newUser.save();

    // 5. Response
    res.status(201).json({
      message: "Participant registered successfully",
      userId: newUser._id,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      message: "Server error during signup",
    });
  }
});


/**
 * Login
 * POST /api/auth/login
 */

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // 2. Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 4. Generate JWT
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    // 5. Send response
    res.status(200).json({
      message: "Login successful",
      token,
      role: user.role,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: "Server error during login",
    });
  }
});


module.exports = router;

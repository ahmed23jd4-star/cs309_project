const express = require("express");
const User = require("../models/User");
const { protect, signToken } = require("../middleware/auth");
const { isValidCode } = require("../utils/signupCodes");

const router = express.Router();

// "admin" is left out on purpose: nobody can register as admin.
const SIGNUP_ROLES = ["student", "staff", "moderator"];

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
const isPhone = (v) => /^(\+?20|0)?1[0125]\d{8}$/.test(String(v || "").replace(/\s|-/g, ""));

router.post("/register", async (req, res) => {
  const { name = "", email = "", phone = "", password = "", role = "student", staffCode = "" } = req.body;

  const errors = {};
  if (name.trim().length < 3) errors.name = "Full name must be at least 3 characters.";
  if (!isEmail(email)) errors.email = "Enter a valid email address.";
  if (!isPhone(phone)) errors.phone = "Enter a valid Egyptian mobile number.";
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
    errors.password = "Password must be at least 8 characters with letters and numbers.";
  if (!SIGNUP_ROLES.includes(role)) errors.role = "Choose a valid role.";
  if (Object.keys(errors).length) return res.status(400).json({ message: "Please fix the errors.", errors });

  if (role !== "student") {
    if (!(await isValidCode(staffCode))) {
      const message = "Wrong or expired code. Ask the admin for the current one.";
      return res.status(403).json({ message, errors: { staffCode: message } });
    }
  }

  if (await User.exists({ email: email.toLowerCase().trim() })) {
    return res.status(409).json({ message: "This email is already registered.", errors: { email: "This email is already registered." } });
  }

  const user = await User.create({ name, email, phone, password, role });
  res.status(201).json({ token: signToken(user), user });
});

router.post("/login", async (req, res) => {
  const { email = "", password = "" } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  if (!user || !(await user.checkPassword(String(password)))) {
    return res.status(401).json({ message: "Wrong email or password." });
  }
  res.json({ token: signToken(user), user });
});

router.get("/me", protect, (req, res) => {
  res.json({ user: req.user });
});

router.put("/me", protect, async (req, res) => {
  const { name = req.user.name, phone = req.user.phone, bio = req.user.bio } = req.body;
  const errors = {};
  if (String(name).trim().length < 3) errors.name = "Full name must be at least 3 characters.";
  if (!isPhone(phone)) errors.phone = "Enter a valid Egyptian mobile number.";
  if (String(bio).length > 160) errors.bio = "Bio must be 160 characters or fewer.";
  if (Object.keys(errors).length) return res.status(400).json({ message: "Please fix the errors.", errors });

  req.user.name = String(name).trim();
  req.user.phone = String(phone).trim();
  req.user.bio = String(bio);
  await req.user.save();
  res.json({ user: req.user });
});

module.exports = router;

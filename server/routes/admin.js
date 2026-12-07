// The admin manages the sign-up code and can add other admins. Nothing else.
const express = require("express");
const User = require("../models/User");
const { protect, requireRole } = require("../middleware/auth");
const { currentCode, renewCode } = require("../utils/signupCodes");

const router = express.Router();
router.use(protect, requireRole("admin"));

async function sendCode(res) {
  const { code, expiresAt } = await currentCode();
  res.set("Cache-Control", "no-store");
  res.json({ code, secondsLeft: Math.max(0, Math.round((expiresAt - Date.now()) / 1000)) });
}

router.get("/code", (_req, res) => sendCode(res));

router.post("/code", async (_req, res) => {
  await renewCode();
  await sendCode(res);
});

// Make an existing account an admin.
router.post("/admins", async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const user = email ? await User.findOne({ email }) : null;
  if (!user) return res.status(404).json({ message: "No account with this email. They must register first." });
  if (user.role === "admin") return res.status(409).json({ message: "This account is already an admin." });
  await User.updateOne({ _id: user._id }, { role: "admin" });
  res.json({ message: `${user.email} is now an admin.` });
});

module.exports = router;

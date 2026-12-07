const mongoose = require("mongoose");

// The current sign-up code, shared by staff and moderators (a single record).
const signupCodeSchema = new mongoose.Schema(
  {
    key: { type: String, default: "signup", unique: true },
    code: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SignupCode", signupCodeSchema);

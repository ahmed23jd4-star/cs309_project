// One sign-up code for staff and moderators that changes every 15 minutes.
// There is no background timer (Vercel has none): an expired code is
// replaced the next time somebody asks for it.
const crypto = require("crypto");
const SignupCode = require("../models/SignupCode");

const KEY = "signup";
const LIFETIME_MS = 15 * 60 * 1000;
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L

const randomCode = () => Array.from({ length: 6 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join("");
const fresh = () => ({ code: randomCode(), expiresAt: new Date(Date.now() + LIFETIME_MS) });

async function currentCode() {
  const now = new Date();
  const valid = await SignupCode.findOne({ key: KEY, expiresAt: { $gt: now } });
  if (valid) return valid;
  try {
    return await SignupCode.findOneAndUpdate({ key: KEY, expiresAt: { $lte: now } }, fresh(), { upsert: true, new: true });
  } catch (err) {
    if (err.code !== 11000) throw err; // another request created it first
    return SignupCode.findOne({ key: KEY });
  }
}

// Replaces the code now, even if it has not expired yet.
const renewCode = () => SignupCode.findOneAndUpdate({ key: KEY }, fresh(), { upsert: true, new: true });

async function isValidCode(input) {
  const code = String(input || "").trim().toUpperCase();
  if (!code) return false;
  return Boolean(await SignupCode.exists({ key: KEY, code, expiresAt: { $gt: new Date() } }));
}

module.exports = { currentCode, renewCode, isValidCode };

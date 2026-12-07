const jwt = require("jsonwebtoken");
const User = require("../models/User");

const STAFF_ROLES = ["staff", "moderator"];

function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

async function userFromRequest(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(payload.id);
  } catch {
    return null;
  }
}

async function protect(req, res, next) {
  const user = await userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Please log in first." });
  // The admin only manages the sign-up code (and their own account).
  if (user.role === "admin" && !["/api/auth", "/api/admin"].includes(req.baseUrl)) {
    return res.status(403).json({ message: "The admin account only manages sign-up codes." });
  }
  req.user = user;
  next();
}

async function optionalAuth(req, _res, next) {
  req.user = await userFromRequest(req);
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to do this." });
    }
    next();
  };
}

const isStaff = (user) => Boolean(user && STAFF_ROLES.includes(user.role));
const isModerator = (user) => Boolean(user && user.role === "moderator");

module.exports = { protect, optionalAuth, requireRole, signToken, isStaff, isModerator, STAFF_ROLES };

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

// Requires a valid login token. Sets req.user.
async function protect(req, res, next) {
  const user = await userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Please log in first." });
  req.user = user;
  next();
}

// Sets req.user when a valid token is sent, but lets guests through too.
async function optionalAuth(req, _res, next) {
  req.user = await userFromRequest(req);
  next();
}

// Use after protect: only lets the listed roles through.
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to do this." });
    }
    next();
  };
}

const isStaff = (user) => Boolean(user && STAFF_ROLES.includes(user.role));
// Moderators do everything staff do, and they also moderate content (any post, any review).
const isModerator = (user) => Boolean(user && user.role === "moderator");

module.exports = { protect, optionalAuth, requireRole, signToken, isStaff, isModerator, STAFF_ROLES };

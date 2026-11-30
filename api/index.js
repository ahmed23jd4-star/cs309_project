require("dotenv").config();
const connectDB = require("../server/config/db");
const app = require("../server/app");

const fail = (res, message) => {
  res.statusCode = 500;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ message }));
};

module.exports = async (req, res) => {
  if (!process.env.JWT_SECRET) return fail(res, "JWT_SECRET is not set in the Vercel environment variables.");
  try {
    await connectDB();
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    return fail(res, "Database connection failed. Check MONGODB_URI and Atlas Network Access.");
  }
  return app(req, res);
};

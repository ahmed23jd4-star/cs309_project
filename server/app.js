// Builds the Express app (routes, CORS, errors). server.js starts it.
const express = require("express");
const cors = require("cors");

const app = express();

// Allow the React app (localhost in development, Vercel online) to call the API.
const allowed = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)),
  })
);
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req, res) => res.json({ name: "Campus Lost & Found API", status: "ok" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/items", require("./routes/browse"));
app.use("/api/items", require("./routes/items"));
app.use("/api/images", require("./routes/images"));
app.use("/api/cart", require("./routes/cart"));
app.use("/api/claims", require("./routes/claims"));
app.use("/api/staff", require("./routes/staff"));
app.use("/api/reviews", require("./routes/reviews"));

app.use((_req, res) => res.status(404).json({ message: "Route not found." }));

// One place that turns errors into clear JSON responses.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.name === "ValidationError") {
    const errors = Object.fromEntries(Object.entries(err.errors).map(([key, e]) => [key, e.message]));
    return res.status(400).json({ message: "Please fix the errors.", errors });
  }
  if (err.name === "CastError") return res.status(400).json({ message: `Invalid value for ${err.path}.` });
  if (err.code === 11000) return res.status(409).json({ message: "This record already exists." });
  if (err.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message: "Image must be 2 MB or smaller." });
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON body." });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : err.message });
});

module.exports = app;

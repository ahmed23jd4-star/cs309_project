const express = require("express");
const mongoose = require("mongoose");
const Item = require("../models/Item");
const { optionalAuth } = require("../middleware/auth");

const router = express.Router();

const OWNER_FIELDS = "name role";
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", optionalAuth, async (req, res) => {
  const { q, type, category, location, status, from, to, mine } = req.query;
  const filter = {};

  if (q && String(q).trim()) {
    const rx = new RegExp(escapeRegex(String(q).trim()), "i");
    filter.$or = [{ title: rx }, { description: rx }, { location: rx }];
  }
  if (["lost", "found"].includes(type)) filter.type = type;
  if (Item.CATEGORIES.includes(category)) filter.category = category;
  if (["open", "returned"].includes(status)) filter.status = status;
  if (location && String(location).trim()) filter.location = new RegExp(escapeRegex(String(location).trim()), "i");
  if (from || to) {
    filter.date = {};
    if (from && !isNaN(Date.parse(from))) filter.date.$gte = new Date(from);
    if (to && !isNaN(Date.parse(to))) filter.date.$lte = new Date(`${to}T23:59:59.999Z`);
    if (!Object.keys(filter.date).length) delete filter.date;
  }
  if (mine === "true") {
    if (!req.user) return res.status(401).json({ message: "Please log in first." });
    filter.owner = req.user._id;
  }

  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const [items, total] = await Promise.all([
    Item.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("owner", OWNER_FIELDS),
    Item.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
});

router.get("/stats", async (_req, res) => {
  const [lost, found, returned] = await Promise.all([
    Item.countDocuments({ type: "lost", status: "open" }),
    Item.countDocuments({ type: "found", status: "open" }),
    Item.countDocuments({ status: "returned", type: "found" }),
  ]);
  res.json({ lost, found, returned });
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Item not found." });
  const item = await Item.findById(req.params.id).populate("owner", OWNER_FIELDS);
  if (!item) return res.status(404).json({ message: "Item not found." });
  res.json({ item });
});

const STOP_WORDS = new Set(["the", "and", "with", "for", "near", "was", "has", "have", "this", "that", "from", "black", "white"]);
const words = (text) =>
  new Set(
    String(text)
      .toLowerCase()
      .split(/[^a-z0-9؀-ۿ]+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
  );

function score(base, other) {
  let points = 0;
  const reasons = [];
  const baseWords = words(`${base.title} ${base.description}`);
  const shared = [...words(`${other.title} ${other.description}`)].filter((w) => baseWords.has(w));
  if (shared.length) {
    points += Math.min(shared.length, 5) * 2;
    reasons.push(`Shared words: ${shared.slice(0, 5).join(", ")}`);
  }
  const placeA = base.location.toLowerCase();
  const placeB = other.location.toLowerCase();
  if (placeA === placeB || placeA.includes(placeB) || placeB.includes(placeA)) {
    points += 3;
    reasons.push("Same location");
  }
  const days = Math.abs(base.date - other.date) / 86400000;
  if (days <= 3) {
    points += 2;
    reasons.push("Within 3 days");
  } else if (days <= 14) {
    points += 1;
    reasons.push("Within 2 weeks");
  }
  return { points, reasons };
}

router.get("/:id/matches", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Item not found." });
  const base = await Item.findById(req.params.id);
  if (!base) return res.status(404).json({ message: "Item not found." });

  const candidates = await Item.find({
    _id: { $ne: base._id },
    type: base.type === "lost" ? "found" : "lost",
    category: base.category,
    status: "open",
    owner: { $ne: base.owner },
  })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("owner", OWNER_FIELDS);

  const matches = candidates
    .map((item) => ({ item, ...score(base, item) }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 10)
    .map(({ item, points, reasons }) => ({ item, score: points, reasons: ["Same category", ...reasons] }));

  res.json({ matches });
});

module.exports = router;

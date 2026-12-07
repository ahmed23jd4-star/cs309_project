// Create / Update / Delete for lost & found posts.
// (Reading and searching posts lives in routes/browse.js.)
const express = require("express");
const mongoose = require("mongoose");
const Item = require("../models/Item");
const Image = require("../models/Image");
const Claim = require("../models/Claim");
const { protect, isModerator } = require("../middleware/auth");
const { imageIdOf } = require("../utils/imagePath");

const router = express.Router();

const EDITABLE = ["type", "title", "description", "category", "location", "date", "image"];

function pick(body) {
  const data = {};
  for (const key of EDITABLE) if (body[key] !== undefined) data[key] = body[key];
  if (data.image === "") data.image = null;
  return data;
}

async function checkImage(value, user) {
  if (!value) return null;
  const imageId = imageIdOf(value);
  if (!imageId) return "Invalid image.";
  const image = await Image.findById(imageId).select("uploadedBy");
  if (!image) return "Image not found. Upload it again.";
  if (!image.uploadedBy.equals(user._id)) return "You can only use images you uploaded.";
  return null;
}

async function loadEditable(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: "Item not found." });
    return null;
  }
  const item = await Item.findById(req.params.id);
  if (!item) {
    res.status(404).json({ message: "Item not found." });
    return null;
  }
  if (!item.owner.equals(req.user._id) && !isModerator(req.user)) {
    res.status(403).json({ message: "Only the person who posted this item (or a moderator) can change it." });
    return null;
  }
  return item;
}

// POST /api/items
router.post("/", protect, async (req, res) => {
  const data = pick(req.body);
  const imageError = await checkImage(data.image, req.user);
  if (imageError) return res.status(400).json({ message: imageError });
  const item = await Item.create({ ...data, owner: req.user._id });
  res.status(201).json({ item });
});

// PUT /api/items/:id
router.put("/:id", protect, async (req, res) => {
  const item = await loadEditable(req, res);
  if (!item) return;
  if (item.status === "returned") {
    return res.status(400).json({ message: "This item was already returned and can no longer be edited." });
  }
  const data = pick(req.body);
  if (data.image !== undefined && imageIdOf(data.image) !== imageIdOf(item.image)) {
    const imageError = await checkImage(data.image, req.user);
    if (imageError) return res.status(400).json({ message: imageError });
  }
  const oldImage = imageIdOf(item.image);
  item.set(data);
  await item.save();
  if (oldImage && oldImage !== imageIdOf(item.image)) await Image.deleteOne({ _id: oldImage });
  res.json({ item });
});

// DELETE /api/items/:id
router.delete("/:id", protect, async (req, res) => {
  const item = await loadEditable(req, res);
  if (!item) return;
  await item.deleteOne();
  const imageId = imageIdOf(item.image);
  if (imageId) await Image.deleteOne({ _id: imageId });
  // Close any claims still waiting on this post.
  await Claim.updateMany(
    { item: item._id, status: "pending" },
    { status: "rejected", staffNote: "The post was deleted.", decidedAt: new Date() }
  );
  res.json({ message: "Item deleted." });
});

module.exports = router;

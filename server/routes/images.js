const express = require("express");
const mongoose = require("mongoose");
const Image = require("../models/Image");
const Item = require("../models/Item");
const { protect } = require("../middleware/auth");
const { upload } = require("../middleware/upload");
const { toImagePath } = require("../utils/imagePath");

const router = express.Router();


router.post("/", protect, upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
  const image = await Image.create({
    data: req.file.buffer,
    contentType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: req.user._id,
  });
  res.status(201).json({ id: image._id, path: toImagePath(image._id) });
});


router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).end();
  const image = await Image.findById(req.params.id);
  if (!image) return res.status(404).end();
  res.set("Content-Type", image.contentType);
  res.set("Cache-Control", "public, max-age=604800, immutable");
  res.set("X-Content-Type-Options", "nosniff");
  res.send(image.data);
});

// Removes a photo the user uploaded but no post uses (they changed or removed it before publishing).
router.delete("/:id", protect, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Image not found." });
  const image = await Image.findById(req.params.id).select("uploadedBy");
  if (!image || !image.uploadedBy.equals(req.user._id)) return res.status(404).json({ message: "Image not found." });
  // Raw collection: old posts store the id as an ObjectId, new ones as a path.
  const inUse = await Item.collection.countDocuments({ image: { $in: [toImagePath(image._id), image._id, String(image._id)] } });
  if (inUse) return res.status(409).json({ message: "This image is used by a post." });
  await image.deleteOne();
  res.json({ message: "Image deleted." });
});

module.exports = router;

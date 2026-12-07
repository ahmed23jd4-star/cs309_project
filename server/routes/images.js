const express = require("express");
const mongoose = require("mongoose");
const Image = require("../models/Image");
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

module.exports = router;

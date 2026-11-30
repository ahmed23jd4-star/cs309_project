const express = require("express");
const mongoose = require("mongoose");
const Claim = require("../models/Claim");
const Cart = require("../models/Cart");
const Item = require("../models/Item");
const { protect } = require("../middleware/auth");

const router = express.Router();


router.post("/", protect, async (req, res) => {
  const { itemIds = [], message = "", lostItemId = null } = req.body;

  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    return res.status(400).json({ message: "Select at least one item to claim." });
  }
  if (String(message).trim().length < 10) {
    return res.status(400).json({
      message: "Describe how you can prove the item is yours (at least 10 characters).",
      errors: { message: "At least 10 characters." },
    });
  }

  let lostItem = null;
  if (lostItemId) {
    if (!mongoose.isValidObjectId(lostItemId)) return res.status(400).json({ message: "Invalid lost post." });
    lostItem = await Item.findOne({ _id: lostItemId, owner: req.user._id, type: "lost" });
    if (!lostItem) return res.status(400).json({ message: "The linked lost post must be one of your own lost posts." });
  }

  const created = [];
  const skipped = [];
  for (const id of itemIds.slice(0, 20)) {
    if (!mongoose.isValidObjectId(id)) {
      skipped.push({ itemId: id, reason: "Invalid item." });
      continue;
    }
    const item = await Item.findById(id);
    if (!item || item.type !== "found" || item.status !== "open") {
      skipped.push({ itemId: id, reason: "Item is no longer available." });
      continue;
    }
    if (item.owner.equals(req.user._id)) {
      skipped.push({ itemId: id, reason: "You posted this item." });
      continue;
    }
    if (await Claim.exists({ item: id, claimant: req.user._id, status: { $in: ["pending", "approved"] } })) {
      skipped.push({ itemId: id, reason: "You already claimed this item." });
      continue;
    }
    created.push(
      await Claim.create({ item: id, claimant: req.user._id, lostItem: lostItem?._id || null, message: String(message).trim() })
    );
  }

  const validIds = itemIds.filter((id) => mongoose.isValidObjectId(id));
  await Cart.updateOne({ user: req.user._id }, { $pull: { items: { item: { $in: validIds } } } });

  if (!created.length) return res.status(400).json({ message: "No claims were sent.", skipped });
  res.status(201).json({ claims: created, skipped });
});

router.get("/mine", protect, async (req, res) => {
  const claims = await Claim.find({ claimant: req.user._id })
    .sort({ createdAt: -1 })
    .populate("item", "title type category location date image status")
    .populate("lostItem", "title");
  res.json({ claims });
});


router.delete("/:id", protect, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Claim not found." });
  const claim = await Claim.findOne({ _id: req.params.id, claimant: req.user._id });
  if (!claim) return res.status(404).json({ message: "Claim not found." });
  if (claim.status !== "pending") return res.status(400).json({ message: "Only pending claims can be cancelled." });
  await claim.deleteOne();
  res.json({ message: "Claim cancelled." });
});

module.exports = router;

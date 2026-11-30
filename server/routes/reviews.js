const express = require("express");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Claim = require("../models/Claim");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();


router.get("/", async (req, res) => {
  const filter = {};
  if (req.query.item) {
    if (!mongoose.isValidObjectId(req.query.item)) return res.json({ reviews: [], average: null });
    filter.item = req.query.item;
  }
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(limit).populate("author", "name").populate("item", "title");
  const average = reviews.length ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10 : null;
  res.json({ reviews, average });
});


router.post("/", protect, async (req, res) => {
  const { claimId, rating, comment = "" } = req.body;
  const stars = Number(rating);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5.", errors: { rating: "Choose 1 to 5 stars." } });
  }
  if (String(comment).length > 500) {
    return res.status(400).json({ message: "Comment is too long.", errors: { comment: "500 characters max." } });
  }
  if (!mongoose.isValidObjectId(claimId)) return res.status(400).json({ message: "Invalid claim." });

  const claim = await Claim.findById(claimId);
  if (!claim || !claim.claimant.equals(req.user._id)) return res.status(404).json({ message: "Claim not found." });
  if (claim.status !== "approved") {
    return res.status(400).json({ message: "You can review only after staff approve your claim." });
  }
  if (claim.reviewed || (await Review.exists({ claim: claim._id }))) {
    return res.status(409).json({ message: "You already reviewed this recovery." });
  }

  const review = await Review.create({
    claim: claim._id,
    item: claim.item,
    author: req.user._id,
    rating: stars,
    comment: String(comment).trim(),
  });
  claim.reviewed = true;
  await claim.save();
  await review.populate("author", "name");
  res.status(201).json({ review });
});

router.delete("/:id", protect, requireRole("moderator"), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Review not found." });
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ message: "Review not found." });
 
  await Claim.updateOne({ _id: review.claim }, { reviewed: false });
  res.json({ message: "Review deleted." });
});

module.exports = router;

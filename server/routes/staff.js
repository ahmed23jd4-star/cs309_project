const express = require("express");
const mongoose = require("mongoose");
const Claim = require("../models/Claim");
const Item = require("../models/Item");
const { protect, requireRole, STAFF_ROLES } = require("../middleware/auth");

const router = express.Router();
router.use(protect, requireRole(...STAFF_ROLES));

router.get("/stats", async (_req, res) => {
  const [pending, approved, rejected] = await Promise.all(
    ["pending", "approved", "rejected"].map((status) => Claim.countDocuments({ status }))
  );
  res.json({ pending, approved, rejected });
});

router.get("/claims", async (req, res) => {
  const status = ["pending", "approved", "rejected"].includes(req.query.status) ? req.query.status : "pending";
  const claims = await Claim.find({ status })
    .sort({ createdAt: status === "pending" ? 1 : -1 })
    .limit(100)
    .populate("claimant", "name email phone")
    .populate({ path: "item", populate: { path: "owner", select: "name email phone" } })
    .populate("lostItem", "title description location date image")
    .populate("reviewedBy", "name");
  res.json({ claims });
});

router.patch("/claims/:id", async (req, res) => {
  const { decision, note = "" } = req.body;
  if (!["approved", "rejected"].includes(decision)) {
    return res.status(400).json({ message: "Decision must be approved or rejected." });
  }
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Claim not found." });
  const claim = await Claim.findById(req.params.id);
  if (!claim) return res.status(404).json({ message: "Claim not found." });
  if (claim.status !== "pending") return res.status(400).json({ message: "This claim was already decided." });

  const item = await Item.findById(claim.item);
  if (decision === "approved" && (!item || item.status !== "open")) {
    return res.status(400).json({ message: "This item is no longer available." });
  }

  claim.status = decision;
  claim.staffNote = String(note).slice(0, 500);
  claim.reviewedBy = req.user._id;
  claim.decidedAt = new Date();
  await claim.save();

  if (decision === "approved") {
    item.status = "returned";
    item.returnedTo = claim.claimant;
    await item.save();
    if (claim.lostItem) {
      await Item.updateOne({ _id: claim.lostItem, owner: claim.claimant }, { status: "returned", returnedTo: claim.claimant });
    }
    await Claim.updateMany(
      { item: item._id, status: "pending", _id: { $ne: claim._id } },
      { status: "rejected", staffNote: "Item was returned to another claimant.", reviewedBy: req.user._id, decidedAt: new Date() }
    );
  }

  res.json({ claim });
});

module.exports = router;

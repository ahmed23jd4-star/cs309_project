const mongoose = require("mongoose");


const claimSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true }, 
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    lostItem: { type: mongoose.Schema.Types.ObjectId, ref: "Item", default: null }, 
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 }, 
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    staffNote: { type: String, default: "", maxlength: 500 },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    decidedAt: { type: Date, default: null },
    reviewed: { type: Boolean, default: false }, 
  },
  { timestamps: true }
);

claimSchema.index({ item: 1, claimant: 1 });
claimSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Claim", claimSchema);

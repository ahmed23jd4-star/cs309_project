const mongoose = require("mongoose");
const { imageIdOf, toImagePath } = require("../utils/imagePath");

const CATEGORIES = ["Electronics", "Bags", "Keys", "ID Cards", "Books", "Clothing", "Accessories", "Other"];

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["lost", "found"], required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    category: { type: String, enum: CATEGORIES, required: true },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    date: { type: Date, required: true }, // when it was lost / found
    image: {
      type: String, // path of the photo, e.g. /api/images/<id>
      default: null,
      set: toImagePath,
      validate: { validator: (v) => !v || Boolean(imageIdOf(v)), message: "Invalid image." },
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["open", "returned"], default: "open" },
    returnedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

itemSchema.index({ type: 1, status: 1, category: 1, createdAt: -1 });

const Item = mongoose.model("Item", itemSchema);
Item.CATEGORIES = CATEGORIES;
module.exports = Item;

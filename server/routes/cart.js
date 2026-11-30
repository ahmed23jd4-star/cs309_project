const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Item = require("../models/Item");
const { protect } = require("../middleware/auth");

const router = express.Router();
const MAX_ITEMS = 20;

async function getCart(userId) {
  return (await Cart.findOne({ user: userId })) || Cart.create({ user: userId, items: [] });
}


async function send(res, cart) {
  await cart.populate({ path: "items.item", populate: { path: "owner", select: "name role" } });
  const items = cart.items.filter((row) => row.item && row.item.status === "open").map((row) => row.item);
  res.json({ items, count: items.length });
}


router.get("/", protect, async (req, res) => {
  return send(res, await getCart(req.user._id));
});


router.post("/", protect, async (req, res) => {
  const { itemId } = req.body;
  if (!mongoose.isValidObjectId(itemId)) return res.status(400).json({ message: "Invalid item." });
  const item = await Item.findById(itemId);
  if (!item) return res.status(404).json({ message: "Item not found." });
  if (item.type !== "found") return res.status(400).json({ message: "Only found items can be claimed." });
  if (item.status !== "open") return res.status(400).json({ message: "This item was already returned." });
  if (item.owner.equals(req.user._id)) return res.status(400).json({ message: "You cannot claim an item you posted." });

  const cart = await getCart(req.user._id);
  if (cart.items.some((row) => row.item.equals(item._id))) {
    return res.status(409).json({ message: "This item is already in your claim list." });
  }
  if (cart.items.length >= MAX_ITEMS) {
    return res.status(400).json({ message: `Your claim list can hold up to ${MAX_ITEMS} items.` });
  }
  cart.items.push({ item: item._id });
  await cart.save();
  return send(res.status(201), cart);
});


router.delete("/:itemId", protect, async (req, res) => {
  const cart = await getCart(req.user._id);
  cart.items = cart.items.filter((row) => String(row.item) !== req.params.itemId);
  await cart.save();
  return send(res, cart);
});


router.delete("/", protect, async (req, res) => {
  const cart = await getCart(req.user._id);
  cart.items = [];
  await cart.save();
  return send(res, cart);
});

module.exports = router;

// Must match the list in server/models/Item.js
export const CATEGORIES = ["Electronics", "Bags", "Keys", "ID Cards", "Books", "Clothing", "Accessories", "Other"];

export const CATEGORY_ICONS = {
  Electronics: "📱",
  Bags: "🎒",
  Keys: "🔑",
  "ID Cards": "🪪",
  Books: "📚",
  Clothing: "🧥",
  Accessories: "⌚",
  Other: "📦",
};

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

// yyyy-mm-dd for <input type="date">
export const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

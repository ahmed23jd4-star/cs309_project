import { CATEGORIES } from "./constants";

export function validateItem(f) {
  const e = {};
  if (!["lost", "found"].includes(f.type)) e.type = "Choose lost or found.";
  if (f.title.trim().length < 3) e.title = "Title must be at least 3 characters.";
  else if (f.title.trim().length > 80) e.title = "Title must be 80 characters or fewer.";
  if (!CATEGORIES.includes(f.category)) e.category = "Choose a category.";
  if (f.description.trim().length < 10) e.description = "Describe the item in at least 10 characters.";
  else if (f.description.length > 1000) e.description = "Description must be 1000 characters or fewer.";
  if (!f.location.trim()) e.location = "Where was it lost or found?";
  if (!f.date) e.date = "Choose the date.";
  else if (new Date(f.date) > new Date()) e.date = "The date cannot be in the future.";
  return e;
}

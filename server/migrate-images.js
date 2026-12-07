// Converts old posts that store the photo as an id into the new path format.
// Preview:  npm run migrate-images
// Apply:    npm run migrate-images -- --apply
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Item = require("./models/Item");
const { toImagePath } = require("./utils/imagePath");

async function run() {
  await connectDB();
  const apply = process.argv.includes("--apply");
  const items = Item.collection; // raw collection, so values are read exactly as stored
  const old = await items.find({ image: { $type: "objectId" } }, { projection: { image: 1 } }).toArray();
  console.log(`${old.length} post(s) still use the old format.`);
  if (!apply) return console.log("Nothing was changed. Add --apply to convert them.");
  for (const item of old) {
    await items.updateOne({ _id: item._id }, { $set: { image: toImagePath(item.image) } });
  }
  console.log(`Converted ${old.length} post(s).`);
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

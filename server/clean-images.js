// Deletes uploaded photos that no post uses (left behind when someone
// picked a photo and then changed it or never published).
// Preview:  npm run clean-images
// Delete:   npm run clean-images -- --apply
// Photos uploaded in the last hour are skipped (their post may still be being written).
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Image = require("./models/Image");
const Item = require("./models/Item");
const { imageIdOf } = require("./utils/imagePath");

async function run() {
  await connectDB();
  const apply = process.argv.includes("--apply");
  const used = new Set();
  // Raw collection: old posts store an ObjectId, new ones a path.
  for await (const item of Item.collection.find({ image: { $ne: null } }, { projection: { image: 1 } })) {
    used.add(imageIdOf(item.image));
  }
  const cutoff = new Date(Date.now() - 60 * 60 * 1000);
  const images = await Image.find({ createdAt: { $lt: cutoff } }).select("size createdAt");
  const unused = images.filter((img) => !used.has(String(img._id)));
  for (const img of unused) console.log(`${img._id}  ${img.createdAt.toISOString().slice(0, 16)}  ${img.size} bytes`);
  console.log(`${unused.length} unused photo(s) out of ${images.length}.`);
  if (!apply) return console.log("Nothing was deleted. Add --apply to delete them.");
  const { deletedCount } = await Image.deleteMany({ _id: { $in: unused.map((i) => i._id) } });
  console.log(`Deleted ${deletedCount}.`);
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

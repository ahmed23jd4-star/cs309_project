require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Item = require("./models/Item");
const Image = require("./models/Image");
const Cart = require("./models/Cart");
const Claim = require("./models/Claim");
const Review = require("./models/Review");
const SignupCode = require("./models/SignupCode");

const USERS = [
  { name: "Sara Staff", email: "staff@campus.test", phone: "01011111111", role: "staff", password: "Staff12345" },
  { name: "Omar Moderator", email: "moderator@campus.test", phone: "01022222222", role: "moderator", password: "Moder12345" },
  { name: "Mona Student", email: "mona@campus.test", phone: "01033333333", role: "student", password: "Student123" },
  { name: "Youssef Student", email: "youssef@campus.test", phone: "01244444444", role: "student", password: "Student123" },
];

const daysAgo = (n) => new Date(Date.now() - n * 86400000);

async function run() {
  await connectDB();
  const reset = process.argv.includes("--reset");

  if (reset) {
    await Promise.all([User, Item, Image, Cart, Claim, Review, SignupCode].map((M) => M.deleteMany({})));
    console.log("Old data removed.");
  } else if (await User.exists({})) {
    console.log("The database already has users. Nothing was added. Use `npm run seed -- --reset` to start over.");
    return;
  }

  const users = [];
  for (const u of USERS) users.push(await User.create(u));
  const [staff, , mona, youssef] = users;

  await Item.create([
    { type: "found", title: "Black Samsung phone", description: "Samsung Galaxy with a cracked corner and a blue case, found on a bench.", category: "Electronics", location: "Library", date: daysAgo(1), owner: staff._id },
    { type: "found", title: "Student ID card", description: "University ID card found near the cafeteria entrance. Name hidden for privacy.", category: "ID Cards", location: "Cafeteria", date: daysAgo(2), owner: youssef._id },
    { type: "found", title: "Set of keys with red keychain", description: "Three keys on a ring with a red football keychain.", category: "Keys", location: "Parking lot B", date: daysAgo(3), owner: staff._id },
    { type: "found", title: "Grey backpack", description: "Grey backpack with a laptop sleeve and some notebooks inside.", category: "Bags", location: "Building C, room 204", date: daysAgo(5), owner: youssef._id },
    { type: "lost", title: "Calculus textbook", description: "Thomas Calculus, 14th edition, my name is written inside the cover.", category: "Books", location: "Lecture hall 3", date: daysAgo(4), owner: mona._id },
    { type: "lost", title: "Silver watch", description: "Casio silver watch with a metal strap, lost after the sports class.", category: "Accessories", location: "Sports hall", date: daysAgo(6), owner: youssef._id },
    { type: "found", title: "Blue water bottle", description: "Metal blue water bottle with stickers.", category: "Other", location: "Library", date: daysAgo(8), owner: mona._id },
  ]);

  console.log(`Demo data added: ${users.length} users, 7 items.`);
  console.log("Test accounts are listed in README.md.");
}

run()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

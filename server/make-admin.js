// Turns an existing account into the admin:  npm run make-admin -- someone@example.com
// Needed for the first admin only; later admins are added from the admin page.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");

async function run() {
  const email = String(process.argv[2] || "").toLowerCase().trim();
  if (!email) throw new Error("Add the email: npm run make-admin -- someone@example.com");
  await connectDB();
  const user = await User.findOneAndUpdate({ email }, { role: "admin" }, { new: true });
  if (!user) throw new Error("No account with this email. Register it on the website first (as a student).");
  console.log(`${user.email} is now the admin.`);
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

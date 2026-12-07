// Prints the current staff / moderator sign-up code:  npm run codes
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { currentCode } = require("./utils/signupCodes");

async function run() {
  await connectDB();
  const { code, expiresAt } = await currentCode();
  console.log(`Sign-up code: ${code}   valid until ${expiresAt.toLocaleTimeString()}`);
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

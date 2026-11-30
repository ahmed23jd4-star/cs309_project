const mongoose = require("mongoose");

const DB_NAME = process.env.MONGO_DB_NAME || "campus_lost_found";
let connecting = null;

async function connectDB(uri = process.env.MONGODB_URI || process.env.MONGO_URI) {
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Copy .env.example to .env and add your MongoDB Atlas connection string.");
  }
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!connecting) {
    connecting = mongoose
      .connect(uri, { dbName: DB_NAME, serverSelectionTimeoutMS: 10000 })
      .then(() => {
        console.log(`MongoDB connected: ${mongoose.connection.host} / ${DB_NAME}`);
        return mongoose.connection;
      })
      .catch((err) => {
        connecting = null;
        throw err;
      });
  }
  return connecting;
}

module.exports = connectDB;

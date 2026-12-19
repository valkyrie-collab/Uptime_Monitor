// const { loadEnvFile } = require("node:process");
// const path = require("node:path");

// loadEnvFile(path.resolve(__dirname, "../../.env")); //going back two dir back from current dir

const mongoose = require('mongoose');
const mongo_url = process.env.MONGO_URL;

module.exports = async function connectDB() {
  await mongoose.connect(mongo_url);
  console.log("Connection status:", mongoose.connection.host);
}

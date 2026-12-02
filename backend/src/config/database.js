const mongoose = require("mongoose");
const config = require("./index");

let connecting = null;

// Idempotent: app.js (serverless entry) and server.js may both call this.
const connectDB = () => {
  if (connecting) return connecting;

  if (!config.mongodbUri) {
    console.error("Error: MONGODB_URI is not defined in environment variables");
    console.error("Please create a .env file in the backend folder with your MongoDB Atlas connection string");
    process.exit(1);
  }

  connecting = mongoose
    .connect(config.mongodbUri, { serverSelectionTimeoutMS: 10000 })
    .then((conn) => {
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    })
    .catch((error) => {
      // Don't process.exit here: on Vercel that kills the function instance and
      // the in-flight request becomes a bare 500. Reset so the next request
      // retries, and let the caller decide (server.js exits, the request
      // middleware in app.js answers 503).
      console.error(`MongoDB connection error: ${error.message}`);
      connecting = null;
      throw error;
    });
  return connecting;
};

module.exports = connectDB;

/**
 * ============================================
 * DATABASE CONNECTION - db.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * This file handles connecting to MongoDB using Mongoose.
 * We keep it separate from server.js for clean code organization.
 * 
 * WHAT IT DOES:
 * 1. Takes the MONGO_URI from .env file
 * 2. Connects to MongoDB
 * 3. Logs success or exits on failure
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // mongoose.connect() returns a promise
    // We pass the URI from environment variables
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Exit process with failure code (1)
    process.exit(1);
  }
};

module.exports = connectDB;

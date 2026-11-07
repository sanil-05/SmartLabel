const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // This looks into your .env file for the URI
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    //console.log("checking for the db connection in console");
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1); // Stop the server if the database fails
  }
};

module.exports = connectDB;
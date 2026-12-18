import mongoose from "mongoose";

/**
 * Connects to MongoDB using MONGO_URI from environment variables.
 * Logs connection status and returns the connection state.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    console.warn("MONGO_URI is not set in backend/.env. Skipping MongoDB connection.");
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
}

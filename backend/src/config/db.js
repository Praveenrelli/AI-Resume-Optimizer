import mongoose from "mongoose";

export const isDbConnected = () => mongoose.connection.readyState === 1;

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection Error: ${error.message}`);
    // Disable Mongoose buffering so fallback store responds immediately instead of timing out after 10s
    mongoose.set("bufferCommands", false);
    console.warn("[MongoDB] Running in offline/fallback mode because DB is disconnected.");
    return null;
  }
};

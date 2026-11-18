import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection Error: ${error.message}`);
    // Non-fatal warning so mock/demo mode can still function if DB is unreachable
    console.warn("[MongoDB] Running in offline/fallback mode if DB is disconnected.");
    return null;
  }
};

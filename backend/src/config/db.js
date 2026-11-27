import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connects to MongoDB Atlas using the dedicated `serveease` database
 * (MONGODB_DB_NAME), regardless of what the URI path says.
 */
export async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DB_NAME,
    serverSelectionTimeoutMS: 10_000,
  });
  if (!env.isTest) {
    console.log(`MongoDB connected (database: ${mongoose.connection.name})`);
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
}

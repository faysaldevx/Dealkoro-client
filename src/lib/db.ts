import "server-only";
import { MongoClient } from "mongodb";

export const mongo = new MongoClient(process.env.MONGODB_URI!, { serverSelectionTimeoutMS: 8000 });

// The driver never reopens a connection whose first attempt failed. Serverless hosts cause that by freezing
// the process mid-connect, so every request makes sure the connection is open before using it.
export async function connectDb() {
  try {
    await mongo.connect();
  } catch (err) {
    console.warn("MongoDB connection failed, trying once more:", (err as Error).message);
    await mongo.connect();
  }
}

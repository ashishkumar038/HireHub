import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

try {
  console.log("URI:", process.env.MONGODB_URI);

  await mongoose.connect(process.env.MONGODB_URI);

  console.log("✅ Connected Successfully");
} catch (error) {
  console.error(error);
}
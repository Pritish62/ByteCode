import mongoose from "mongoose";

export const connectMongoDB = async () => {
    const uri = process.env.MONGODB_URI?.trim();

    if (!uri) {
        console.log("MongoDB connection skipped: MONGODB_URI is not configured.");
        return false;
    }

    await mongoose.connect(uri);
    console.log("MongoDB connected successfully!");
    return true;
};

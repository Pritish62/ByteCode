import mongoose from "mongoose";

const getMongoUri = () =>
    process.env.MONGODB_URI?.trim() ||
    process.env.MONGODB_URL?.trim() ||
    process.env.MONGO_URI?.trim();

export const connectMongoDB = async () => {
    const uri = getMongoUri();

    if (!uri) {
        console.log("MongoDB connection skipped: MONGODB_URI is not configured.");
        return false;
    }

    if (mongoose.connection.readyState === 1) {
        return true;
    }

    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10_000,
    });
    await mongoose.connection.db.admin().ping();

    console.log("MongoDB connected successfully!");
    return true;
};

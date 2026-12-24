import "dotenv/config";

import app from "./app.js";
import prisma from "./config/prisma.js";
import { connectMongoDB } from "./config/mongodb.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await prisma.$connect();
        console.log("Neon PostgreSQL connected successfully!");

        await connectMongoDB();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        await prisma.$disconnect();
        process.exit(1);
    }
};

startServer();

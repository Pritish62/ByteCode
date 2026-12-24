import express from "express";
import cors from "cors";

import { errorHandler } from "./middlewares/error-middleware.js";
import authRoutes from "./routes/auth.routes.js";
import problemRoutes from "./routes/problem.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        credentials: true,
    }),
);

// Mount auth routes before parsers so Better Auth receives the raw request.
app.use("/api/auth", authRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", userRoutes);
app.use("/api/problems", problemRoutes);

app.use(errorHandler);

export default app;

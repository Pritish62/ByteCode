import express from "express";
import cors from "cors";

import { corsOptions } from "./config/cors.js";
import { errorHandler } from "./middlewares/error-middleware.js";
import aiRoutes from "./routes/ai.routes.js";
import authRoutes from "./routes/auth.routes.js";
import collectionRoutes from "./routes/collection.routes.js";
import playlistRoutes from "./routes/playlist.routes.js";
import problemRoutes from "./routes/problem.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();

app.use(cors(corsOptions));

// Mount auth routes before parsers so Better Auth receives the raw request.
app.use("/api/auth", authRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", userRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/collection", collectionRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/ai", aiRoutes);

app.use(errorHandler);

export default app;

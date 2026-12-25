const configuredOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => new URL(origin).origin);

const allowedOrigins = new Set(configuredOrigins);

export const corsOptions = {
    origin(origin, callback) {
        // Requests from curl, Postman, and server-to-server clients have no Origin.
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }

        const error = new Error("Origin is not allowed by CORS");
        error.statusCode = 403;
        error.code = "CORS_ORIGIN_DENIED";
        return callback(error);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
    optionsSuccessStatus: 204,
    maxAge: 86_400,
};

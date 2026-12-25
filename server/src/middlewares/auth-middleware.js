import { fromNodeHeaders } from "better-auth/node";

import { auth } from "../lib/auth.js";
import asyncHandler from "../utils/asyncHandler.js";

const getRequestSession = (req) =>
    auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
    });

const attachSession = (req, session) => {
    req.user = session.user;
    req.session = session.session;
};

const logAuthDebug = (req) => {
    console.log("Cookie received:", Boolean(req.headers.cookie));
    console.log("User attached:", req.user?.id);
};

export const optionalAuth = asyncHandler(async (req, _res, next) => {
    const session = await getRequestSession(req);

    if (session) {
        attachSession(req, session);
    }

    logAuthDebug(req);
    return next();
});

export const requireAuth = asyncHandler(async (req, res, next) => {
    const session = await getRequestSession(req);

    if (session) {
        attachSession(req, session);
    }

    logAuthDebug(req);

    if (!session) {
        return res.status(401).json({ message: "Authentication required" });
    }

    return next();
});

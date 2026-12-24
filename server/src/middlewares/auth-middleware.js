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

export const optionalAuth = asyncHandler(async (req, _res, next) => {
    const session = await getRequestSession(req);

    if (session) {
        attachSession(req, session);
    }

    return next();
});

export const requireAuth = asyncHandler(async (req, res, next) => {
    const session = await getRequestSession(req);

    if (!session) {
        return res.status(401).json({ message: "Authentication required" });
    }

    attachSession(req, session);
    return next();
});

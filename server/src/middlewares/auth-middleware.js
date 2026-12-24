import { fromNodeHeaders } from "better-auth/node";

import { auth } from "../lib/auth.js";
import asyncHandler from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
    const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
        return res.status(401).json({ message: "Authentication required" });
    }

    req.user = session.user;
    req.session = session.session;
    return next();
});

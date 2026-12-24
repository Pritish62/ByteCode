import { Router } from "express";
import { toNodeHandler } from "better-auth/node";

import { auth } from "../lib/auth.js";

const router = Router();

// Better Auth must receive requests before body-parsing middleware.
router.all("/*splat", toNodeHandler(auth));

export default router;

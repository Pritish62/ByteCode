import { Router } from "express";

import {
    generateProblem,
    reviewProblem,
} from "../controllers/ai.controller.js";
import { requireAuth } from "../middlewares/auth-middleware.js";
import { validate } from "../utils/zodValidator.js";
import {
    generateProblemSchema,
    reviewProblemSchema,
} from "../validators/ai.validator.js";

const router = Router();

// Every request uses OpenAI credit, so every endpoint needs a signed-in user.
router.use(requireAuth);

router.post(
    "/generate-problem",
    validate(generateProblemSchema),
    generateProblem,
);

router.post("/review-problem", validate(reviewProblemSchema), reviewProblem);

export default router;

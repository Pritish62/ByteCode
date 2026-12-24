import { Router } from "express";

import {
    createProblem,
    deleteProblem,
    getProblem,
    listProblem,
    updateProblem,
} from "../controllers/problem.controller.js";
import {
    optionalAuth,
    requireAuth,
} from "../middlewares/auth-middleware.js";
import { validate } from "../utils/zodValidator.js";
import {
    createProblemSchema,
    problemIdParamsSchema,
    updateProblemSchema,
} from "../validators/problem.validator.js";

const router = Router();

router
    .route("/")
    .post(requireAuth, validate(createProblemSchema), createProblem)
    .get(optionalAuth, listProblem);

router
    .route("/:id")
    .get(optionalAuth, validate(problemIdParamsSchema, "params"), getProblem)
    .patch(
        requireAuth,
        validate(problemIdParamsSchema, "params"),
        validate(updateProblemSchema),
        updateProblem,
    )
    .delete(
        requireAuth,
        validate(problemIdParamsSchema, "params"),
        deleteProblem,
    );

export default router;

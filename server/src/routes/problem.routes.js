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

import * as problemTestSuiteController from
    "../controllers/problem-test-suite.controller.js";

import {
    problemTestSuiteParamsSchema,
    createProblemTestSuiteSchema,
    updateProblemTestSuiteSchema,
} from "../validators/problem-test-suite.validator.js";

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

// Hidden test suites are for the problem's author only. requireAuth runs first,
// so a signed-out request gets 401 before any validation details.

// Create hidden test suite
router.post(
    "/:problemId/test-suite",
    requireAuth,
    validate(problemTestSuiteParamsSchema, "params"),
    validate(createProblemTestSuiteSchema, "body"),
    problemTestSuiteController.createTestSuite
);

// Get hidden test suite
router.get(
    "/:problemId/test-suite",
    requireAuth,
    validate(problemTestSuiteParamsSchema, "params"),
    problemTestSuiteController.getTestSuite
);

// Replace hidden test suite
router.put(
    "/:problemId/test-suite",
    requireAuth,
    validate(problemTestSuiteParamsSchema, "params"),
    validate(updateProblemTestSuiteSchema, "body"),
    problemTestSuiteController.updateTestSuite
);

// Delete hidden test suite
router.delete(
    "/:problemId/test-suite",
    requireAuth,
    validate(problemTestSuiteParamsSchema, "params"),
    problemTestSuiteController.deleteTestSuite
);

export default router;

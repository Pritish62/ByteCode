import { z } from "zod";

import {
    MAX_HIDDEN_TEST_CASES,
    MAX_TEST_CASE_LENGTH,
} from "../constants/problem-test-suite.constants.js";

// Validate a single hidden test case
const hiddenTestCaseSchema = z.object({
    input: z.string().max(MAX_TEST_CASE_LENGTH),

    expectedOutput: z.string().max(MAX_TEST_CASE_LENGTH),
}).strict();


// Validate the complete test suite payload
const problemTestSuitePayloadSchema = z.object({
    testCases: z
        .array(hiddenTestCaseSchema)
        .min(1, "At least one hidden test case is required.")
        .max(
            MAX_HIDDEN_TEST_CASES,
            `Maximum ${MAX_HIDDEN_TEST_CASES} hidden test cases are allowed.`
        ),
}).strict();

// Validate route parameter
export const problemTestSuiteParamsSchema = z.object({
    problemId: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid problem ID."),
}).strict();

// Create a new hidden test suite
export const createProblemTestSuiteSchema =
    problemTestSuitePayloadSchema;

// Replace an existing hidden test suite
export const updateProblemTestSuiteSchema =
    problemTestSuitePayloadSchema;
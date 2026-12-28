import { z } from "zod";

import { PROBLEM_DIFFICULTIES } from "../models/problem.js";

export const generatedProblemSchema = (
    z.object({
        title: z.string().max(200),
        description: z.string(),
        difficulty: z.enum(PROBLEM_DIFFICULTIES),
        tags: z.array(z.string()),
        topics: z.array(z.string()),
        constraints: z.array(z.string()),
        sampleTestCases: z.array(
            z.object({
                input: z.string(),
                expectedOutput: z.string(),
                explanation: z.string(),
            })
        ),
    })
)

const reviewText = z.string().trim().min(1);

const CHECK_STATUSES = ["passed", "warning", "failed"];

// Difficulty, tags and topics are only recommendations, and a missing edge
// case is not an error, so these checks can't fail.
const ADVICE_STATUSES = ["passed", "warning"];

const reviewCheck = (statuses) =>
    z.object({
        status: z.enum(statuses),
        feedback: reviewText,
    });

// A path in the reviewed problem with indexes from 0, such as "description",
// "constraints[1]" or "sampleTestCases[0].expectedOutput".
const PROBLEM_FIELD_PATH =
    /^(title|description|difficulty|(tags|topics|constraints)(\[[0-9]+\])?|sampleTestCases(\[[0-9]+\](\.(input|expectedOutput|explanation))?)?)$/;

// The AI's review report. The fields are in the order the model writes them:
// the details first, then the summary and status that depend on them.
export const reviewReportSchema = z.object({
    checks: z.object({
        problemStatement: reviewCheck(CHECK_STATUSES),
        inputOutput: reviewCheck(CHECK_STATUSES),
        constraints: reviewCheck(CHECK_STATUSES),
        difficulty: reviewCheck(ADVICE_STATUSES),
        topics: reviewCheck(ADVICE_STATUSES),
        sampleTestCases: reviewCheck(CHECK_STATUSES),
        edgeCases: reviewCheck(ADVICE_STATUSES),
    }),
    issues: z.array(
        z.object({
            severity: z.enum(["error", "warning", "suggestion"]),
            field: z.string().regex(PROBLEM_FIELD_PATH),
            message: reviewText,
            suggestion: reviewText,
        }),
    ),
    // Values for the user to accept or reject. The problem is not changed.
    recommended: z.object({
        difficulty: z.enum(PROBLEM_DIFFICULTIES),
        tags: z.array(reviewText),
        topics: z.array(reviewText),
    }),
    summary: reviewText,
    status: z.enum(["passed", "needs_revision", "review_failed"]),
});

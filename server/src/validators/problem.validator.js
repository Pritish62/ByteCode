import { z } from "zod";

import {
    PROBLEM_DIFFICULTIES,
    PROBLEM_STATUSES,
} from "../models/problem.js";

const requiredText = (field) =>
    z
        .string({ error: `${field} must be a string` })
        .trim()
        .min(1, `${field} is required`);

const stringListSchema = z.array(requiredText("List item"));

const testCaseSchema = z
    .object({
        input: requiredText("Test case input"),
        expectedOutput: requiredText("Expected output"),
        explanation: z.string().trim().optional(),
    })
    .strict();

// Only fields in this allowlist can be supplied by API clients.
// Ownership, counters, slugs, IDs, and timestamps are server-controlled.
const editableProblemFields = {
    title: requiredText("Title").max(200, "Title cannot exceed 200 characters"),
    description: requiredText("Description"),
    difficulty: z.enum(PROBLEM_DIFFICULTIES),
    tags: stringListSchema.optional(),
    topics: stringListSchema.optional(),
    constraints: stringListSchema.optional(),
    sampleTestCases: z.array(testCaseSchema).optional(),
    isPublic: z.boolean().optional(),
    isPublished: z.boolean().optional(),
    status: z.enum(PROBLEM_STATUSES).optional(),
    aiGenerated: z.boolean().optional(),

};

export const createProblemSchema = z.object(editableProblemFields)
    .extend({
        inputFormat: z.string().max(5000).optional().default(""),
        outputFormat: z.string().max(5000).optional().default(""),
    })
    .strict();

export const updateProblemSchema = z
    .object(editableProblemFields)
    .extend({
        inputFormat: z.string().max(5000).optional(),
        outputFormat: z.string().max(5000).optional(),
    })
    .partial()
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one problem field is required",
    });


export const problemIdParamsSchema = z
    .object({
        id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid problem ID"),
    })
    .strict();

export const problemSlugParamsSchema = z
    .object({
        slug: requiredText("Slug")
            .toLowerCase()
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid problem slug"),
    })
    .strict();

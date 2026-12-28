import { z } from "zod";

import { createProblemSchema } from "./problem.validator.js";

// Field rules come from createProblemSchema, so AI input follows the same limits
// as a problem that is saved.
const problemFields = createProblemSchema.shape;

const ROUGH_DESCRIPTION_LIMIT = 2000;

// A box left blank in a form means the value was not provided.
const optionalInput = (schema) =>
    z.preprocess(
        (value) =>
            typeof value === "string" && !value.trim() ? undefined : value,
        schema.optional(),
    );

export const generateProblemSchema = z
    .object({
        title: optionalInput(problemFields.title),
        roughDescription: optionalInput(
            z
                .string({ error: "Rough description must be a string" })
                .trim()
                .max(
                    ROUGH_DESCRIPTION_LIMIT,
                    `Rough description cannot exceed ${ROUGH_DESCRIPTION_LIMIT} characters`,
                ),
        ),
        difficultyPreference: optionalInput(problemFields.difficulty),
    })
    .strict()
    .refine((data) => data.title || data.roughDescription, {
        message: "Provide a title or a rough description",
    });

// For reviewing a written or generated problem: the content fields of
// createProblemSchema, without ownership or publication settings.
export const reviewProblemSchema = createProblemSchema.pick({
    title: true,
    description: true,
    difficulty: true,
    tags: true,
    topics: true,
    constraints: true,
    sampleTestCases: true,
})
.strict();

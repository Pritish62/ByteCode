import { z } from "zod";

import { PROBLEM_DIFFICULTIES } from "../models/problem.js";
import {
    PRACTICE_STATUSES,
    SOURCE_TYPES,
} from "../models/saved-problem.model.js";

const stringOf = (field) =>
    z.string({
        error: (issue) =>
            issue.input === undefined
                ? `${field} is required`
                : `${field} must be a string`,
    });

const requiredText = (field) =>
    stringOf(field).trim().min(1, `${field} is required`);

const objectId = (field) =>
    stringOf(field).regex(/^[a-f\d]{24}$/i, `${field} is not a valid ID`);

// Fields a client may set on either type of entry, and the only ones it may update.
const personalFields = {
    notes: z.string().optional(),
    practiceStatus: z.enum(PRACTICE_STATUSES).optional(),
};

// strict() rejects every key that is not listed, including userId, _id,
// createdAt and updatedAt. The owner always comes from req.user.id.
const platformEntrySchema = z
    .object({
        sourceType: z.literal("platform"),
        problemId: objectId("problemId"),
        ...personalFields,
    })
    .strict();

const externalEntrySchema = z
    .object({
        sourceType: z.literal("external"),
        title: requiredText("title").max(200, "title cannot exceed 200 characters"),
        description: z.string().trim().optional(),
        sourceUrl: z
            .url({
                protocol: /^https?$/,
                error: "sourceUrl must be an http or https URL",
            })
            .optional(),
        sourceName: z.string().trim().optional(),
        difficulty: z.enum(PROBLEM_DIFFICULTIES).optional(),
        tags: z.array(requiredText("Tag")).optional(),
        topics: z.array(requiredText("Topic")).optional(),
        ...personalFields,
    })
    .strict();

export const createCollectionSchema = z.discriminatedUnion(
    "sourceType",
    [platformEntrySchema, externalEntrySchema],
    {
        error: (issue) =>
            issue.code === "invalid_union"
                ? `sourceType must be ${SOURCE_TYPES.join(" or ")}`
                : undefined,
    },
);

export const updateCollectionSchema = z
    .object(personalFields)
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide notes or practiceStatus to update",
    });

export const collectionIdParamsSchema = z
    .object({
        id: objectId("id"),
    })
    .strict();

// Add page and limit here when pagination is built.
export const listCollectionQuerySchema = z
    .object({
        sourceType: z.enum(SOURCE_TYPES).optional(),
        practiceStatus: z.enum(PRACTICE_STATUSES).optional(),
    })
    .strict();

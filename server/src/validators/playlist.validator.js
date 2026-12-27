import { z } from "zod";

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

// The length limits match the maxlength values in playlist.model.js.
const playlistName = requiredText("name").max(
    100,
    "name cannot exceed 100 characters",
);

const playlistDescription = stringOf("description")
    .trim()
    .max(500, "description cannot exceed 500 characters");

// strict() rejects every key that is not listed, including userId and
// savedProblems. The owner always comes from req.user.id, and items are only
// added or removed through the item endpoints.
export const createPlaylistSchema = z
    .object({
        name: playlistName,
        description: playlistDescription.optional(),
    })
    .strict();

// An empty description is allowed, so a user can clear it.
export const updatePlaylistSchema = z
    .object({
        name: playlistName.optional(),
        description: playlistDescription.optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide name or description to update",
    });

export const playlistIdParamsSchema = z
    .object({
        id: objectId("id"),
    })
    .strict();

export const addPlaylistItemSchema = z
    .object({
        savedProblemId: objectId("savedProblemId"),
    })
    .strict();

// itemId is the ID of a SavedProblem in the playlist.
export const removePlaylistItemParamsSchema = z
    .object({
        id: objectId("id"),
        itemId: objectId("itemId"),
    })
    .strict();

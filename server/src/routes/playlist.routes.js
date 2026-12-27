import { Router } from "express";

import {
    addSavedProblem,
    createPlaylist,
    deletePlaylist,
    getPlaylist,
    listPlaylists,
    removeSavedProblem,
    updatePlaylist,
} from "../controllers/playlist.controller.js";
import { requireAuth } from "../middlewares/auth-middleware.js";
import { validate } from "../utils/zodValidator.js";
import {
    addPlaylistItemSchema,
    createPlaylistSchema,
    playlistIdParamsSchema,
    removePlaylistItemParamsSchema,
    updatePlaylistSchema,
} from "../validators/playlist.validator.js";

const router = Router();

// Playlists are private, so every endpoint needs a signed-in user.
router.use(requireAuth);

const validateId = validate(playlistIdParamsSchema, "params");

router
    .route("/")
    .post(validate(createPlaylistSchema), createPlaylist)
    .get(listPlaylists);

router
    .route("/:id")
    .get(validateId, getPlaylist)
    .patch(validateId, validate(updatePlaylistSchema), updatePlaylist)
    .delete(validateId, deletePlaylist);

router
    .route("/:id/items")
    .post(validateId, validate(addPlaylistItemSchema), addSavedProblem);

// This schema checks both IDs. validateId would reject itemId as an unknown key.
router
    .route("/:id/items/:itemId")
    .delete(
        validate(removePlaylistItemParamsSchema, "params"),
        removeSavedProblem,
    );

export default router;

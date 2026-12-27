import * as collectionRepository from "../repositories/collection.repository.js";
import * as playlistRepository from "../repositories/playlist.repository.js";

// Only these keys are copied from request data. userId and savedProblems are
// never among them.
const EDITABLE_FIELDS = ["name", "description"];

const createServiceError = (message, statusCode, code) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
};

const requireUserId = (userId) => {
    if (!userId) {
        throw createServiceError("Authentication required", 401, "UNAUTHORIZED");
    }
};

// Also used for another user's playlist, so its existence is not revealed.
const playlistNotFound = () =>
    createServiceError("Playlist not found", 404, "PLAYLIST_NOT_FOUND");

// Same error as the collection service, also used for another user's entry.
const entryNotFound = () =>
    createServiceError(
        "Collection entry not found",
        404,
        "COLLECTION_ENTRY_NOT_FOUND",
    );

const alreadyInPlaylist = () =>
    createServiceError(
        "Problem is already in this playlist",
        409,
        "ALREADY_IN_PLAYLIST",
    );

const notInPlaylist = () =>
    createServiceError(
        "Problem is not in this playlist",
        404,
        "PLAYLIST_ITEM_NOT_FOUND",
    );

const pick = (source, fields) =>
    Object.fromEntries(
        fields
            .filter((field) => source[field] !== undefined)
            .map((field) => [field, source[field]]),
    );

export const createPlaylist = async (data, userId) => {
    requireUserId(userId);

    // The owner is the signed-in user, never a value sent by the client.
    return await playlistRepository.create({
        ...pick(data, EDITABLE_FIELDS),
        userId,
    });
};

export const listPlaylists = async (userId) => {
    requireUserId(userId);

    return await playlistRepository.findAllByUserId(userId);
};

export const getPlaylist = async (id, userId) => {
    requireUserId(userId);

    const playlist = await playlistRepository.findByIdAndUserId(id, userId);

    if (!playlist) {
        throw playlistNotFound();
    }

    return playlist;
};

export const updatePlaylist = async (id, data, userId) => {
    requireUserId(userId);

    // The owner is part of the update filter, so the ownership check and the
    // write are one atomic operation.
    const playlist = await playlistRepository.updateByIdAndUserId(
        id,
        userId,
        pick(data, EDITABLE_FIELDS),
    );

    if (!playlist) {
        throw playlistNotFound();
    }

    return playlist;
};

export const addSavedProblem = async (id, savedProblemId, userId) => {
    requireUserId(userId);

    if (!(await playlistRepository.existsByIdAndUserId(id, userId))) {
        throw playlistNotFound();
    }

    // One lookup covers both "the entry exists" and "it belongs to this user".
    if (!(await collectionRepository.findByIdAndUserId(savedProblemId, userId))) {
        throw entryNotFound();
    }

    // The repository adds the entry only if the playlist does not hold it, so
    // the duplicate check and the write are one atomic operation.
    const playlist = await playlistRepository.addSavedProblem(
        id,
        userId,
        savedProblemId,
    );

    if (!playlist) {
        // Either the entry is already there, or the playlist was deleted after
        // the first check.
        throw (await playlistRepository.existsByIdAndUserId(id, userId))
            ? alreadyInPlaylist()
            : playlistNotFound();
    }

    return playlist;
};

export const removeSavedProblem = async (id, savedProblemId, userId) => {
    requireUserId(userId);

    if (!(await playlistRepository.existsByIdAndUserId(id, userId))) {
        throw playlistNotFound();
    }

    if (!(await collectionRepository.findByIdAndUserId(savedProblemId, userId))) {
        throw entryNotFound();
    }

    // Removes only the reference. The entry stays in the user's collection.
    const playlist = await playlistRepository.removeSavedProblem(
        id,
        userId,
        savedProblemId,
    );

    if (!playlist) {
        // Either the entry is not in the playlist, or the playlist was deleted
        // after the first check.
        throw (await playlistRepository.existsByIdAndUserId(id, userId))
            ? notInPlaylist()
            : playlistNotFound();
    }

    return playlist;
};

export const deletePlaylist = async (id, userId) => {
    requireUserId(userId);

    // Removes only the playlist. Its SavedProblem entries and the original
    // Problems are never touched.
    const playlist = await playlistRepository.deleteByIdAndUserId(id, userId);

    if (!playlist) {
        throw playlistNotFound();
    }

    return playlist;
};

import * as collectionRepository from "../repositories/collection.repository.js";
import * as playlistRepository from "../repositories/playlist.repository.js";
import * as problemService from "./problem.service.js";

// Only these keys are copied from request data. userId is never one of them.
const PERSONAL_FIELDS = ["notes", "practiceStatus"];
const EXTERNAL_FIELDS = [
    "title",
    "description",
    "sourceUrl",
    "sourceName",
    "difficulty",
    "tags",
    "topics",
];
const LIST_FILTERS = ["sourceType", "practiceStatus"];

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

const alreadySaved = () =>
    createServiceError(
        "Problem is already in your collection",
        409,
        "ALREADY_SAVED",
    );

// Also used for another user's entry, so its existence is not revealed.
const entryNotFound = () =>
    createServiceError(
        "Collection entry not found",
        404,
        "COLLECTION_ENTRY_NOT_FOUND",
    );

const pick = (source, fields) =>
    Object.fromEntries(
        fields
            .filter((field) => source[field] !== undefined)
            .map((field) => [field, source[field]]),
    );

const savePlatformProblem = async (data, userId) => {
    const { problemId } = data;

    // Throws 404 if the problem does not exist or this user cannot see it.
    await problemService.getProblem(problemId, userId);

    if (await collectionRepository.existsPlatformSave(userId, problemId)) {
        throw alreadySaved();
    }

    try {
        return await collectionRepository.create({
            ...pick(data, PERSONAL_FIELDS),
            sourceType: "platform",
            problemId,
            userId,
        });
    } catch (error) {
        // Another request saved it after the check; the unique index caught it.
        if (error?.code === 11000) {
            throw alreadySaved();
        }
        throw error;
    }
};

const saveExternalProblem = async (data, userId) =>
    await collectionRepository.create({
        ...pick(data, ["sourceType", ...EXTERNAL_FIELDS, ...PERSONAL_FIELDS]),
        userId,
    });

export const createCollection = async (data, userId) => {
    requireUserId(userId);

    return data.sourceType === "platform"
        ? await savePlatformProblem(data, userId)
        : await saveExternalProblem(data, userId);
};

export const listCollection = async (filters = {}, userId) => {
    requireUserId(userId);

    return await collectionRepository.findAllByUserId(
        userId,
        pick(filters, LIST_FILTERS),
    );
};

export const getCollectionItem = async (id, userId) => {
    requireUserId(userId);

    const entry = await collectionRepository.findByIdAndUserId(id, userId);

    if (!entry) {
        throw entryNotFound();
    }

    return entry;
};

export const updateCollection = async (id, data, userId) => {
    requireUserId(userId);

    const entry = await collectionRepository.updateByIdAndUserId(
        id,
        userId,
        pick(data, PERSONAL_FIELDS),
    );

    if (!entry) {
        throw entryNotFound();
    }

    return entry;
};

export const deleteCollection = async (id, userId) => {
    requireUserId(userId);

    // Removes only the saved entry. The original Problem is never touched.
    const entry = await collectionRepository.deleteByIdAndUserId(id, userId);

    // Playlists refer to entries by ID, so drop those references too. This runs
    // even if nothing was deleted, so retrying a delete whose cleanup failed
    // still finishes it.
    await playlistRepository.removeSavedProblemFromAll(userId, id);

    if (!entry) {
        throw entryNotFound();
    }

    return entry;
};

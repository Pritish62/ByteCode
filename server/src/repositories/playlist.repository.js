import Playlist from "../models/playlist.model.js";
// Registers the SavedProblem and Problem models that populate() refers to.
import "../models/saved-problem.model.js";
import { buildVisibilityFilter } from "../utils/problemVisibility.js";

// Loads a playlist's entries and the Problem behind each platform entry. Only
// the owner's entries are loaded. As in the collection repository, problemId
// comes back null if the problem was deleted or is hidden from this user.
const visibleItems = (userId) => ({
    path: "savedProblems",
    match: { userId },
    populate: {
        path: "problemId",
        match: buildVisibilityFilter(userId),
    },
});

// Insert a playlist
export const create = async (data) => {
    return await Playlist.create(data);
};

// Fetch a user's playlists, newest first. Items are left as IDs so that the
// list stays light.
export const findAllByUserId = async (userId) => {
    return await Playlist.find({ userId }).sort({ createdAt: -1 });
};

// Fetch one owned playlist with its items
export const findByIdAndUserId = async (id, userId) => {
    return await Playlist.findOne({ _id: id, userId }).populate(
        visibleItems(userId),
    );
};

// Update an owned playlist. data holds name and/or description.
export const updateByIdAndUserId = async (id, userId, data) => {
    return await Playlist.findOneAndUpdate({ _id: id, userId }, data, {
        returnDocument: "after",
        runValidators: true,
    }).populate(visibleItems(userId));
};

// Check that a playlist exists and belongs to this user
export const existsByIdAndUserId = async (id, userId) => {
    return await Playlist.exists({ _id: id, userId });
};

// Delete an owned playlist. The collection entries in it are kept.
export const deleteByIdAndUserId = async (id, userId) => {
    return await Playlist.findOneAndDelete({ _id: id, userId });
};

// Add a collection entry to an owned playlist that does not hold it yet. null
// means the playlist is missing or already has the entry. The caller must check
// that the entry belongs to userId.
export const addSavedProblem = async (id, userId, savedProblemId) => {
    return await Playlist.findOneAndUpdate(
        { _id: id, userId, savedProblems: { $ne: savedProblemId } },
        { $addToSet: { savedProblems: savedProblemId } },
        { returnDocument: "after" },
    ).populate(visibleItems(userId));
};

// Remove an entry from an owned playlist that holds it. null means the playlist
// is missing or does not have the entry. The entry stays in the collection.
export const removeSavedProblem = async (id, userId, savedProblemId) => {
    return await Playlist.findOneAndUpdate(
        { _id: id, userId, savedProblems: savedProblemId },
        { $pull: { savedProblems: savedProblemId } },
        { returnDocument: "after" },
    ).populate(visibleItems(userId));
};

// Remove an entry from all of a user's playlists, for when it is deleted
export const removeSavedProblemFromAll = async (userId, savedProblemId) => {
    return await Playlist.updateMany(
        { userId, savedProblems: savedProblemId },
        { $pull: { savedProblems: savedProblemId } },
    );
};

import SavedProblem from "../models/saved-problem.model.js";
import { buildVisibilityFilter } from "../utils/problemVisibility.js";

// Loads the Problem behind a platform entry under that problem's own access
// rules: problemId comes back null if it was deleted or is hidden from this user.
// External entries have no problemId, so nothing is loaded for them.
const visibleProblem = (userId) => ({
    path: "problemId",
    match: buildVisibilityFilter(userId),
});

// Insert a collection entry
export const create = async (data) => {
    return await SavedProblem.create(data);
};

// Fetch a user's collection, newest first.
// userId goes after the spread so that filters can never override it.
export const findAllByUserId = async (userId, filters = {}) => {
    return await SavedProblem.find({ ...filters, userId })
        .sort({ createdAt: -1 })
        .populate(visibleProblem(userId));
};

// Fetch one owned entry
export const findByIdAndUserId = async (id, userId) => {
    return await SavedProblem.findOne({ _id: id, userId }).populate(
        visibleProblem(userId),
    );
};

// Update an owned entry
export const updateByIdAndUserId = async (id, userId, data) => {
    return await SavedProblem.findOneAndUpdate({ _id: id, userId }, data, {
        returnDocument: "after",
        runValidators: true,
    }).populate(visibleProblem(userId));
};

// Delete an owned entry
export const deleteByIdAndUserId = async (id, userId) => {
    return await SavedProblem.findOneAndDelete({ _id: id, userId });
};

// Check for an existing save of a platform problem
export const existsPlatformSave = async (userId, problemId) => {
    return await SavedProblem.exists({
        userId,
        problemId,
        sourceType: "platform",
    });
};

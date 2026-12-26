// Who can see a platform problem. The problem service and the collection
// repository both use this, so a saved reference follows the same rules.
const publicProblem = () => ({
    isPublic: true,
    isPublished: true,
    status: "published",
});

// Query form, for find() and populate({ match }).
export const buildVisibilityFilter = (userId) =>
    userId
        ? { $or: [publicProblem(), { createdBy: String(userId) }] }
        : publicProblem();

// The same rule for a problem that is already loaded.
export const canViewProblem = (problem, userId) =>
    (Boolean(userId) && String(problem.createdBy) === String(userId)) ||
    Object.entries(publicProblem()).every(
        ([field, value]) => problem[field] === value,
    );

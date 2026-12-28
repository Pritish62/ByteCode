import * as problemRepository from "../repositories/problem.repository.js";
import { verifyProblemReviewToken } from "../utils/problem-review-token.js";
import {
    buildVisibilityFilter,
    canViewProblem,
} from "../utils/problemVisibility.js";

const MAX_SLUG_CREATION_ATTEMPTS = 10;

const ALLOWED_FILTERS = [
    "difficulty",
    "status",
    "isPublic",
    "isPublished",
    "createdBy",
    "aiGenerated",
    "tags",
    "topics",
];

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

// A new problem needs the approval token of a passed AI review, issued to this
// user for exactly this content. The token checks throw their own errors:
// invalid or expired (400), another user's (403) or changed content (409).
// Only the reviewed fields are compared, so settings such as isPublic can
// still change after the review.
const assertReviewApproved = (problemData, userId, reviewToken) => {
    if (!reviewToken) {
        throw createServiceError(
            "Review the problem with AI before you create it.",
            400,
            "REVIEW_REQUIRED",
        );
    }

    const approval = verifyProblemReviewToken(reviewToken, {
        userId,
        problem: problemData,
    });

    // Only passed reviews get a token now. This keeps it so if that changes.
    if (approval.status !== "passed") {
        throw createServiceError(
            "The problem must pass the AI review before you can create it.",
            403,
            "REVIEW_NOT_PASSED",
        );
    }
};

const isOwner = (problem, userId) =>
    Boolean(userId) && String(problem.createdBy) === String(userId);

const assertOwnership = (problem, userId) => {
    requireUserId(userId);

    if (!isOwner(problem, userId)) {
        throw createServiceError(
            "You do not have permission to modify this problem",
            403,
            "FORBIDDEN",
        );
    }
};

const slugify = (title) => {
    const slug = String(title)
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    return slug || "problem";
};

const generateUniqueSlug = async (title, attemptedSlugs = new Set()) => {
    const baseSlug = slugify(title);
    let slug = baseSlug;
    let suffix = 2;

    while (
        attemptedSlugs.has(slug) ||
        (await problemRepository.existsBySlug(slug))
    ) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
    }

    return slug;
};

const isDuplicateSlugError = (error) =>
    error?.code === 11000 &&
    (error?.keyPattern?.slug === 1 ||
        Object.hasOwn(error?.keyValue ?? {}, "slug") ||
        String(error?.message).includes("slug_1"));

const normalizeFilterValue = (value) => {
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
};

const buildFilters = (filters) =>
    Object.fromEntries(
        ALLOWED_FILTERS.filter(
            (field) => filters[field] !== undefined && filters[field] !== "",
        ).map((field) => [field, normalizeFilterValue(filters[field])]),
    );

const buildVisibleProblemFilters = (filters, userId) => {
    const requestedFilters = buildFilters(filters);
    const visibilityFilter = buildVisibilityFilter(userId);

    if (Object.keys(requestedFilters).length === 0) {
        return visibilityFilter;
    }

    return {
        $and: [requestedFilters, visibilityFilter],
    };
};

// `reviewToken` comes from the X-Problem-Review-Token header, never from
// problemData.
export const createProblem = async (problemData, userId, reviewToken) => {
    requireUserId(userId);
    assertReviewApproved(problemData, userId, reviewToken);

    const {
        _id: _ignoredId,
        createdBy: _ignoredCreatedBy,
        likes: _ignoredLikes,
        slug: _ignoredSlug,
        ...safeProblemData
    } = problemData;
    const attemptedSlugs = new Set();

    for (let attempt = 0; attempt < MAX_SLUG_CREATION_ATTEMPTS; attempt += 1) {
        const slug = await generateUniqueSlug(
            problemData.title,
            attemptedSlugs,
        );

        try {
            return await problemRepository.create({
                ...safeProblemData,
                slug,
                createdBy: String(userId),
            });
        } catch (error) {
            if (!isDuplicateSlugError(error)) {
                throw error;
            }

            attemptedSlugs.add(slug);
        }
    }

    throw createServiceError(
        "Unable to generate a unique problem slug",
        409,
        "SLUG_CONFLICT",
    );
};

export const listProblems = async (filters = {}, userId) => {
    const visibleFilters = buildVisibleProblemFilters(filters, userId);
    return await problemRepository.findAll(visibleFilters);
};

export const getProblem = async (id, userId) => {
    const problem = await problemRepository.findById(id);

    if (!problem || !canViewProblem(problem, userId)) {
        throw createServiceError("Problem not found", 404, "PROBLEM_NOT_FOUND");
    }

    return problem;
};

export const updateProblem = async (id, updateData, userId) => {
    const problem = await getProblem(id, userId);
    assertOwnership(problem, userId);

    const {
        _id: _ignoredId,
        createdBy: _ignoredCreatedBy,
        likes: _ignoredLikes,
        slug: _ignoredSlug,
        ...safeUpdateData
    } = updateData;

    const updatedProblem = await problemRepository.updateById(id, safeUpdateData);

    if (!updatedProblem) {
        throw createServiceError("Problem not found", 404, "PROBLEM_NOT_FOUND");
    }

    return updatedProblem;
};

export const deleteProblem = async (id, userId) => {
    const problem = await getProblem(id, userId);
    assertOwnership(problem, userId);

    const deletedProblem = await problemRepository.deleteById(id);

    if (!deletedProblem) {
        throw createServiceError("Problem not found", 404, "PROBLEM_NOT_FOUND");
    }

    return deletedProblem;
};

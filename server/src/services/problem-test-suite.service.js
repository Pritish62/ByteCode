import * as problemTestSuiteRepository from
    "../repositories/problem-test-suite.repository.js";

import * as problemService from "./problem.service.js";

// The same error shape as the other services. The global error handler sends
// statusCode, message and code.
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

const testSuiteNotFound = () =>
    createServiceError(
        "Hidden test suite not found.",
        404,
        "TEST_SUITE_NOT_FOUND",
    );

const testSuiteExists = () =>
    createServiceError(
        "A hidden test suite already exists for this problem.",
        409,
        "TEST_SUITE_ALREADY_EXISTS",
    );

// Verify that the problem exists and belongs to the current user.
// getProblem returns the Problem document, or throws 404 PROBLEM_NOT_FOUND when
// the problem is missing or hidden from this user, so another user's private
// problem is not revealed. A problem the user can see but doesn't own gets 403.
const verifyProblemOwnership = async (problemId, userId) => {
    requireUserId(userId);

    const problem = await problemService.getProblem(problemId, userId);

    if (String(problem.createdBy) !== String(userId)) {
        throw createServiceError(
            "You are not authorized to manage this problem's hidden tests.",
            403,
            "FORBIDDEN",
        );
    }

    return problem;
};

// Create a hidden test suite
export const createTestSuite = async ({
    problemId,
    userId,
    testCases,
}) => {
    await verifyProblemOwnership(problemId, userId);

    const existingSuite =
        await problemTestSuiteRepository.findProblemTestSuiteByProblemId(
            problemId
        );

    if (existingSuite) {
        throw testSuiteExists();
    }

    try {
        return await problemTestSuiteRepository.createProblemTestSuite({
            problemId,
            testCases,
        });
    } catch (error) {
        // Handle a duplicate-key error caused by concurrent requests.
        if (error.code === 11000) {
            throw testSuiteExists();
        }

        throw error;
    }
};

// Get hidden test suite (owner only)
export const getTestSuite = async ({
    problemId,
    userId,
}) => {
    await verifyProblemOwnership(problemId, userId);

    const suite =
        await problemTestSuiteRepository.findProblemTestSuiteByProblemId(
            problemId
        );

    if (!suite) {
        throw testSuiteNotFound();
    }

    return suite;
};

// Replace the complete hidden test suite
export const updateTestSuite = async ({
    problemId,
    userId,
    testCases,
}) => {
    await verifyProblemOwnership(problemId, userId);

    const updatedSuite =
        await problemTestSuiteRepository.replaceProblemTestSuite({
            problemId,
            testCases,
        });

    if (!updatedSuite) {
        throw testSuiteNotFound();
    }

    return updatedSuite;
};

// Delete hidden test suite
export const deleteTestSuite = async ({
    problemId,
    userId,
}) => {
    await verifyProblemOwnership(problemId, userId);

    const deletedSuite =
        await problemTestSuiteRepository.deleteProblemTestSuiteByProblemId(
            problemId
        );

    if (!deletedSuite) {
        throw testSuiteNotFound();
    }

    return deletedSuite;
};

// Internal use only: retrieve hidden tests for code execution.
export const getTestSuiteForExecution = async (problemId) => {
    const suite =
        await problemTestSuiteRepository.findProblemTestSuiteByProblemId(
            problemId
        );

    if (!suite) {
        throw testSuiteNotFound();
    }

    return suite;
};
import * as problemService from "../services/problem.service.js";
import asyncHandler from "../utils/asyncHandler.js";

// The approval of the AI review comes in a header. The body is only problem
// data, and createProblemSchema rejects any other key in it.
const REVIEW_TOKEN_HEADER = "X-Problem-Review-Token";

export const createProblem = asyncHandler(async (req, res) => {
    const problem = await problemService.createProblem(
        req.body,
        req.user?.id,
        req.get(REVIEW_TOKEN_HEADER),
    );

    return res.status(201).json({
        success: true,
        data: { problem },
    });
});

export const listProblem = asyncHandler(async (req, res) => {
    const problems = await problemService.listProblems(req.query, req.user?.id);

    return res.status(200).json({
        success: true,
        data: {
            count: problems.length,
            problems,
        },
    });
});

export const getProblem = asyncHandler(async (req, res) => {
    const problem = await problemService.getProblem(req.params.id, req.user?.id);

    return res.status(200).json({
        success: true,
        data: { problem },
    });
});

export const updateProblem = asyncHandler(async (req, res) => {
    const problem = await problemService.updateProblem(
        req.params.id,
        req.body,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: { problem },
    });
});

export const deleteProblem = asyncHandler(async (req, res) => {
    await problemService.deleteProblem(req.params.id, req.user?.id);

    return res.status(200).json({
        success: true,
        message: "Problem deleted successfully",
    });
});

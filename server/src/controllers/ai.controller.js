import * as aiGenerationService from "../services/ai-generation.service.js";
import * as problemReviewService from "../services/problem-review.service.js";
import asyncHandler from "../utils/asyncHandler.js";

// The route validates req.body with generateProblemSchema. The draft is not
// saved, so the status is 200, not 201.
export const generateProblem = asyncHandler(async (req, res) => {
    const draft = await aiGenerationService.generateProblem(req.body);

    return res.status(200).json({
        success: true,
        data: { draft },
    });
});

// The route validates req.body with reviewProblemSchema. approvalToken is null
// unless the review passed.
export const reviewProblem = asyncHandler(async (req, res) => {
    const { review, approvalToken } = await problemReviewService.reviewProblem(
        req.body,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: { review, approvalToken },
    });
});

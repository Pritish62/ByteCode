import * as problemTestSuiteService from
    "../services/problem-test-suite.service.js";

// Create hidden test suite
export const createTestSuite = async (req, res, next) => {
    try {
        const suite = await problemTestSuiteService.createTestSuite({
            problemId: req.params.problemId,
            userId: req.user?.id,
            testCases: req.body.testCases,
        });

        return res.status(201).json({
            success: true,
            message: "Hidden test suite created successfully.",
            data: suite,
        });
    } catch (error) {
        next(error);
    }
};

// Get hidden test suite
export const getTestSuite = async (req, res, next) => {
    try {
        const suite = await problemTestSuiteService.getTestSuite({
            problemId: req.params.problemId,
            userId: req.user?.id,
        });

        return res.status(200).json({
            success: true,
            data: suite,
        });
    } catch (error) {
        next(error);
    }
};

// Replace hidden test suite
export const updateTestSuite = async (req, res, next) => {
    try {
        const suite = await problemTestSuiteService.updateTestSuite({
            problemId: req.params.problemId,
            userId: req.user?.id,
            testCases: req.body.testCases,
        });

        return res.status(200).json({
            success: true,
            message: "Hidden test suite updated successfully.",
            data: suite,
        });
    } catch (error) {
        next(error);
    }
};

// Delete hidden test suite
export const deleteTestSuite = async (req, res, next) => {
    try {
        await problemTestSuiteService.deleteTestSuite({
            problemId: req.params.problemId,
            userId: req.user?.id,
        });

        return res.status(200).json({
            success: true,
            message: "Hidden test suite deleted successfully.",
        });
    } catch (error) {
        next(error);
    }
};
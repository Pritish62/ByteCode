import ProblemTestSuite from "../models/problem-test-suite.model.js";

// Create a hidden test suite
export const createProblemTestSuite = async ({
    problemId,
    testCases,
}) => {
    return await ProblemTestSuite.create({
        problemId,
        testCases,
    });
};

// Get hidden test suite by problem ID
export const findProblemTestSuiteByProblemId = async (problemId) => {
    return await ProblemTestSuite.findOne({ problemId });
};

// Replace the complete hidden test suite
export const replaceProblemTestSuite = async ({
    problemId,
    testCases,
}) => {
    return await ProblemTestSuite.findOneAndUpdate(
        { problemId },
        {
            $set: {
                testCases,
            },
        },
        {
            // Mongoose 9 deprecates `new: true` and logs a warning for it.
            returnDocument: "after",
            runValidators: true,
        }
    );
};

// Delete hidden test suite by problem ID
export const deleteProblemTestSuiteByProblemId = async (problemId) => {
    return await ProblemTestSuite.findOneAndDelete({ problemId });
};
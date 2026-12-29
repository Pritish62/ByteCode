import mongoose from "mongoose";

// Imported so the Problem model is always registered when this one is, which
// populate("problemId") needs.
import Problem from "./problem.js";

import {
    MAX_HIDDEN_TEST_CASES,
    MAX_TEST_CASE_LENGTH,
} from "../constants/problem-test-suite.constants.js";

const hiddenTestCaseSchema = new mongoose.Schema(
    {
        input: {
            type: String,
            default: "",
            maxlength: MAX_TEST_CASE_LENGTH,
        },

        expectedOutput: {
            type: String,
            default: "",
            maxlength: MAX_TEST_CASE_LENGTH,
        },
    },
    {
        _id: false,
    }
);

const problemTestSuiteSchema = new mongoose.Schema(
    {
        // One suite per problem (see the unique index below). Problem has the
        // other side as the virtual "testSuite".
        problemId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: Problem.modelName,
            required: true,
        },

        testCases: {
            type: [hiddenTestCaseSchema],
            required: true,
            default: [],

            validate: [
                {
                    validator: (cases) => cases.length > 0,
                    message: "At least one hidden test case is required.",
                },
                {
                    validator: (cases) =>
                        cases.length <= MAX_HIDDEN_TEST_CASES,
                    message: `A maximum of ${MAX_HIDDEN_TEST_CASES} hidden test cases is allowed.`,
                },
            ],
        },
    },
    {
        timestamps: true,
    }
);

// Only one hidden test suite per problem.
problemTestSuiteSchema.index(
    { problemId: 1 },
    { unique: true }
);

const ProblemTestSuite =
    mongoose.models.ProblemTestSuite ||
    mongoose.model("ProblemTestSuite", problemTestSuiteSchema);

export default ProblemTestSuite;
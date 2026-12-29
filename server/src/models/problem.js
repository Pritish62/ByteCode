import mongoose from "mongoose";

export const PROBLEM_DIFFICULTIES = ["Easy", "Medium", "Hard"];
export const PROBLEM_STATUSES = ["draft", "published", "archived"];

const testCaseSchema = new mongoose.Schema(
  {
    input: {
      type: String,
      required: true,
      trim: true,
    },

    expectedOutput: {
      type: String,
      required: true,
      trim: true,
    },

    explanation: {
      type: String,
      default: "",
    },
  },
  { _id: true }
);

const problemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    // How the input is given and the output is expected, for the whole problem.
    // Not trimmed, so line breaks and indentation stay as written.
    inputFormat: {
      type: String,
      default: "",
      maxlength: 5000,
    },

    outputFormat: {
      type: String,
      default: "",
      maxlength: 5000,
    },

    difficulty: {
      type: String,
      enum: PROBLEM_DIFFICULTIES,
      required: true,
    },

    tags: {
      type: [String],
      default: [],
    },

    topics: {
      type: [String],
      default: [],
    },

    constraints: {
      type: [String],
      default: [],
    },

    sampleTestCases: {
      type: [testCaseSchema],
      default: [],
    },

    createdBy: {
      type: String,
      required: true,
      index: true,
    },

    isPublic: {
      type: Boolean,
      default: true,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },

    likes: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: PROBLEM_STATUSES,
      default: "draft",
    },

    aiGenerated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

problemSchema.index({ difficulty: 1, createdAt: -1 });
problemSchema.index({ topics: 1 });

// The problem's hidden test suite: ProblemTestSuite.problemId points here, and
// its unique index allows one suite per problem. It is only loaded on request
// with populate("testSuite"), and toJSON leaves virtuals out, so hidden tests
// can't end up in API responses by accident. The model is named as a string
// because problem-test-suite.model.js imports this file.
problemSchema.virtual("testSuite", {
  ref: "ProblemTestSuite",
  localField: "_id",
  foreignField: "problemId",
  justOne: true,
});

const Problem = mongoose.models.Problem || mongoose.model("Problem", problemSchema);

export default Problem;

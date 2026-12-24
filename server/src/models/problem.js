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

const Problem = mongoose.models.Problem || mongoose.model("Problem", problemSchema);

export default Problem;

import mongoose from "mongoose";

// This import also registers the "Problem" model that problemId refers to.
import { PROBLEM_DIFFICULTIES } from "./problem.js";

export const SOURCE_TYPES = ["platform", "external"];
export const PRACTICE_STATUSES = ["todo", "attempted", "solved", "revision"];

// Platform entries read these through populate("problemId"), never from a copy.
const EXTERNAL_ONLY_FIELDS = [
  "title",
  "description",
  "sourceUrl",
  "sourceName",
  "difficulty",
  "tags",
  "topics",
];

const isHttpUrl = (value) => {
  if (!value) return true;

  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

// External entries start with empty lists. Platform entries store none.
const externalList = () => ({
  type: [{ type: String, trim: true }],
  default() {
    return this?.sourceType === "external" ? [] : undefined;
  },
});

const savedProblemSchema = new mongoose.Schema(
  {
    // Better Auth keeps users in PostgreSQL, so this is not an ObjectId.
    userId: {
      type: String,
      required: true,
      immutable: true,
    },

    sourceType: {
      type: String,
      enum: SOURCE_TYPES,
      required: true,
      immutable: true,
    },

    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Problem",
      immutable: true,
      required() {
        return this.sourceType === "platform";
      },
    },

    title: {
      type: String,
      trim: true,
      maxlength: 200,
      required() {
        return this.sourceType === "external";
      },
    },

    description: {
      type: String,
      trim: true,
    },

    sourceUrl: {
      type: String,
      trim: true,
      validate: {
        validator: isHttpUrl,
        message: "sourceUrl must be an http or https URL",
      },
    },

    sourceName: {
      type: String,
      trim: true,
    },

    difficulty: {
      type: String,
      enum: PROBLEM_DIFFICULTIES,
    },

    tags: externalList(),
    topics: externalList(),

    notes: {
      type: String,
      default: "",
    },

    // The user's own progress. Problem.status is the publication state.
    practiceStatus: {
      type: String,
      enum: PRACTICE_STATUSES,
      default: "todo",
    },
  },
  { timestamps: true }
);

// Runs on create() and save(), but not on findByIdAndUpdate().
savedProblemSchema.pre("validate", function () {
  if (this.sourceType === "platform") {
    for (const field of EXTERNAL_ONLY_FIELDS) {
      if (this[field]?.length) {
        this.invalidate(field, `${field} is only allowed for external problems`);
      }
    }
  } else if (this.sourceType === "external" && this.problemId) {
    this.invalidate("problemId", "problemId is only allowed for platform problems");
  }
});

// One save per user per platform problem. The partial filter leaves external
// entries out, so a user can have any number of them.
savedProblemSchema.index(
  { userId: 1, problemId: 1 },
  { unique: true, partialFilterExpression: { sourceType: "platform" } }
);
savedProblemSchema.index({ userId: 1, createdAt: -1 });
savedProblemSchema.index({ userId: 1, practiceStatus: 1, createdAt: -1 });

const SavedProblem =
  mongoose.models.SavedProblem ||
  mongoose.model("SavedProblem", savedProblemSchema);

export default SavedProblem;

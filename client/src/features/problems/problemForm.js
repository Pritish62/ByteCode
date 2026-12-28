import { addTags } from "./tags.js";

// The data side of ProblemForm: its state, validation and API payload.

// A problem with nothing filled in, in the shape the API and AI drafts use.
export const EMPTY_PROBLEM = {
  title: "",
  description: "",
  difficulty: "Easy",
  tags: [],
  topics: [],
  constraints: [],
  sampleTestCases: [],
};

let lastExampleId = 0;
export const createExample = (testCase) => ({
  id: (lastExampleId += 1),
  input: testCase?.input ?? "",
  expectedOutput: testCase?.expectedOutput ?? "",
  explanation: testCase?.explanation ?? "",
});

// The form state for a saved problem or a draft. Whatever it leaves out starts
// empty, so with no argument this is a blank form.
export const toFormValues = (initialValues) => {
  const problem = { ...EMPTY_PROBLEM, ...initialValues };

  return {
    title: problem.title || "",
    description: problem.description || "",
    difficulty: problem.difficulty || "Easy",
    visibility: (problem.isPublic ?? true) ? "public" : "private",
    tags: problem.tags ?? [],
    tagDraft: "",
    topics: problem.topics ?? [],
    topicDraft: "",
    constraints: problem.constraints?.join("\n") ?? "",
    examples: problem.sampleTestCases?.length
      ? problem.sampleTestCases.map(createExample)
      : [createExample()],
  };
};

const isFilled = (example) =>
  Boolean(
    example.input.trim() ||
      example.expectedOutput.trim() ||
      example.explanation.trim(),
  );

// Returned in page order so the first entry is the field to focus.
export const findErrors = (form) => {
  const errors = [];

  if (!form.title.trim()) {
    errors.push({ key: "title", focusId: "problem-title", message: "Add a title." });
  }
  if (!form.description.trim()) {
    errors.push({
      key: "description",
      focusId: "problem-description",
      message: "Add a description.",
    });
  }

  for (const example of form.examples.filter(isFilled)) {
    const hasInput = Boolean(example.input.trim());

    if (!hasInput || !example.expectedOutput.trim()) {
      errors.push({
        key: `example-${example.id}`,
        focusId: `example-${example.id}-${hasInput ? "output" : "input"}`,
        message: "Add both an input and an output, or clear this example.",
      });
    }
  }

  return errors;
};

// The problem itself, in the shape of EMPTY_PROBLEM: what ProblemForm reports
// through onChange and what the AI reviews. Visibility is a setting, not part
// of the problem, so it is left out.
export const toProblemData = (form) => ({
  title: form.title.trim(),
  description: form.description.trim(),
  difficulty: form.difficulty,
  tags: addTags(form.tags, form.tagDraft),
  topics: addTags(form.topics, form.topicDraft),
  constraints: form.constraints
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean),
  sampleTestCases: form.examples.filter(isFilled).map((example) => ({
    input: example.input.trim(),
    expectedOutput: example.expectedOutput.trim(),
    explanation: example.explanation.trim(),
  })),
});

export const toPayload = (form) => ({
  ...toProblemData(form),
  isPublic: form.visibility === "public",
});

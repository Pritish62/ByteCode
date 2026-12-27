import { addTags } from "./tags.js";

// The data side of ProblemForm: its state, validation and API payload.

let lastExampleId = 0;
export const createExample = (testCase) => ({
  id: (lastExampleId += 1),
  input: testCase?.input ?? "",
  expectedOutput: testCase?.expectedOutput ?? "",
  explanation: testCase?.explanation ?? "",
});

export const createInitialForm = () => ({
  title: "",
  description: "",
  difficulty: "Easy",
  visibility: "public",
  tags: [],
  tagDraft: "",
  topics: [],
  topicDraft: "",
  constraints: "",
  examples: [createExample()],
});

// The same state, filled from an existing problem.
export const toFormValues = (problem) => ({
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
});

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

export const toPayload = (form) => ({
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
  isPublic: form.visibility === "public",
});

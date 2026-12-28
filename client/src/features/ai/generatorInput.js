// The data side of the AI generator's inputs: their limits, options and the API
// request.

// The same limits as the API validator.
export const TITLE_LIMIT = 200;
export const DESCRIPTION_LIMIT = 2000;

export const DIFFICULTY_OPTIONS = [
  { value: "", label: "Let AI decide" },
  { value: "Easy", label: "Easy" },
  { value: "Medium", label: "Medium" },
  { value: "Hard", label: "Hard" },
];

export const EMPTY_INPUT = { title: "", roughDescription: "", difficultyPreference: "" };

// The API needs a title or a rough description.
export const hasIdea = (input) =>
  Boolean(input.title.trim() || input.roughDescription.trim());

// Blank fields are left out, so the AI chooses them.
export const toRequest = (input) => {
  const request = {};
  const title = input.title.trim();
  const roughDescription = input.roughDescription.trim();

  if (title) request.title = title;
  if (roughDescription) request.roughDescription = roughDescription;
  if (input.difficultyPreference) {
    request.difficultyPreference = input.difficultyPreference;
  }

  return request;
};

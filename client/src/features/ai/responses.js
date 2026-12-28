// Checks that a successful AI reply holds what the UI is about to show, so an
// unexpected reply, for example from an older server, shows an error instead of
// breaking the page. The server checks the same data more strictly; these
// checks only protect the UI.

const isText = (value) => typeof value === "string";
const isTextList = (value) => Array.isArray(value) && value.every(isText);

const isTestCase = (testCase) =>
  Boolean(testCase) && isText(testCase.input) && isText(testCase.expectedOutput);

export const isGeneratedDraft = (draft) =>
  Boolean(draft) &&
  isText(draft.title) &&
  isText(draft.description) &&
  isText(draft.difficulty) &&
  isTextList(draft.tags) &&
  isTextList(draft.topics) &&
  isTextList(draft.constraints) &&
  Array.isArray(draft.sampleTestCases) &&
  draft.sampleTestCases.every(isTestCase);

// The values that ProblemReviewReport and ProblemReviewIssues can show, as in
// the server's reviewReportSchema.
const REVIEW_STATUSES = ["passed", "needs_revision", "review_failed"];
const CHECK_KEYS = [
  "problemStatement",
  "inputOutput",
  "constraints",
  "difficulty",
  "topics",
  "sampleTestCases",
  "edgeCases",
];
const CHECK_STATUSES = ["passed", "warning", "failed"];
const SEVERITIES = ["error", "warning", "suggestion"];

const isCheck = (check) =>
  Boolean(check) && CHECK_STATUSES.includes(check.status) && isText(check.feedback);

const isIssue = (issue) =>
  Boolean(issue) &&
  SEVERITIES.includes(issue.severity) &&
  isText(issue.field) &&
  isText(issue.message) &&
  isText(issue.suggestion);

export const isReviewReport = (review) =>
  Boolean(review) &&
  REVIEW_STATUSES.includes(review.status) &&
  isText(review.summary) &&
  Boolean(review.checks) &&
  CHECK_KEYS.every((key) => isCheck(review.checks[key])) &&
  Array.isArray(review.issues) &&
  review.issues.every(isIssue) &&
  Boolean(review.recommended) &&
  isText(review.recommended.difficulty) &&
  isTextList(review.recommended.tags) &&
  isTextList(review.recommended.topics);

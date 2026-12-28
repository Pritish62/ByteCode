const SEVERITIES = {
  error: {
    label: "Error",
    badge: "bg-destructive/10 text-destructive",
    card: "border-destructive/25 bg-destructive/5",
  },
  warning: {
    label: "Warning",
    badge: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    card: "border-orange-500/25 bg-orange-500/5",
  },
  suggestion: {
    label: "Suggestion",
    badge: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    card: "border-border bg-muted/30",
  },
};

const FIELD_NAMES = {
  title: "Title",
  description: "Description",
  difficulty: "Difficulty",
  tags: "Tags",
  topics: "Topics",
  constraints: "Constraints",
  sampleTestCases: "Examples",
};

// One entry of a list field. The problem page calls sample test cases examples.
const ITEM_NAMES = {
  tags: "Tag",
  topics: "Topic",
  constraints: "Constraint",
  sampleTestCases: "Example",
};

const PART_NAMES = {
  input: "input",
  expectedOutput: "expected output",
  explanation: "explanation",
};

// "sampleTestCases[0].expectedOutput" becomes "Example 1 expected output".
const fieldName = (path) => {
  const [, field, index, part] =
    path.match(/^(\w+)(?:\[(\d+)\])?(?:\.(\w+))?$/) ?? [];

  if (index === undefined) return FIELD_NAMES[field] ?? path;

  const item = `${ITEM_NAMES[field]} ${Number(index) + 1}`;
  return part ? `${item} ${PART_NAMES[part]}` : item;
};

// Text between backticks, such as `[10, 20, 30]`, is shown as code.
const withCode = (text) =>
  text.split(/`([^`]+)`/).map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="rounded bg-muted px-1.5 py-0.5">
        {part}
      </code>
    ) : (
      part
    ),
  );

export function ReviewBadge({ className, children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {children}
    </span>
  );
}

// A titled list of issues from an AI problem review. Nothing is shown when the
// list is empty.
function ProblemReviewIssues({ title, issues }) {
  if (issues.length === 0) return null;

  return (
    <section>
      <h3 className="text-base font-semibold">{title}</h3>
      <ul className="mt-3 space-y-3">
        {issues.map((issue, index) => {
          const severity = SEVERITIES[issue.severity];

          return (
            <li
              key={`${index}-${issue.field}`}
              className={`rounded-lg border p-4 wrap-anywhere ${severity.card}`}
            >
              <ReviewBadge className={severity.badge}>{severity.label}</ReviewBadge>
              <h4 className="mt-2.5 text-sm font-semibold">{fieldName(issue.field)}</h4>
              <p className="mt-2 text-sm/6">{withCode(issue.message)}</p>
              <p className="mt-2 text-sm/6 text-emerald-600 dark:text-emerald-400">
                Suggested correction: {withCode(issue.suggestion)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default ProblemReviewIssues;

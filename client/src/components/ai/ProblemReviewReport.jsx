import DifficultyBadge from "../problem/DifficultyBadge.jsx";
import LabelList, { sectionLabelClassName } from "./LabelList.jsx";
import ProblemReviewIssues, { ReviewBadge } from "./ProblemReviewIssues.jsx";

const PASSED_BADGE = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
const FAILED_BADGE = "bg-destructive/10 text-destructive";

const REPORT_STATUSES = {
  passed: { label: "Review Passed", badge: PASSED_BADGE },
  needs_revision: { label: "Needs Revision", badge: FAILED_BADGE },
  // Neutral on purpose: it is not a verdict on the problem.
  review_failed: {
    label: "Review Could Not Be Completed",
    badge: "bg-muted text-muted-foreground",
  },
};

const CHECK_STATUSES = {
  passed: { label: "Passed", badge: PASSED_BADGE },
  warning: {
    label: "Warning",
    badge: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  failed: { label: "Failed", badge: FAILED_BADGE },
};

// In the order the cards are shown, two to a row.
const CHECKS = [
  { key: "problemStatement", label: "Problem Statement" },
  { key: "constraints", label: "Constraints" },
  { key: "topics", label: "Topics" },
  { key: "sampleTestCases", label: "Sample Test Cases" },
  { key: "difficulty", label: "Difficulty" },
  { key: "edgeCases", label: "Edge Cases" },
  { key: "inputOutput", label: "Input and Output" },
];

function ValidationChecks({ checks }) {
  return (
    <section>
      <h3 className="text-base font-semibold">Validation Checks</h3>
      <ul className="mt-3 grid gap-2.5 @md:grid-cols-2">
        {CHECKS.map(({ key, label }) => {
          const { status, feedback } = checks[key];
          const state = CHECK_STATUSES[status];

          return (
            <li key={key} className="rounded-lg border border-border p-3">
              <h4 className="text-sm font-semibold">{label}</h4>
              <ReviewBadge className={`mt-1.5 ${state.badge}`}>{state.label}</ReviewBadge>
              <p className="mt-2 text-xs/5 text-muted-foreground">{feedback}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// Values the user can take or leave. Nothing is applied to the problem here.
function Recommendations({ recommended }) {
  return (
    <section className="border-t border-border pt-5">
      <h3 className="text-base font-semibold">Recommended improvements</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        Suggestions only. Your problem hasn't been changed.
      </p>
      <div className="mt-3 space-y-3 rounded-lg border border-border p-4">
        <div>
          <p className={sectionLabelClassName}>Difficulty</p>
          <DifficultyBadge difficulty={recommended.difficulty} />
        </div>
        <div className="grid gap-3 @md:grid-cols-2">
          <LabelList
            label="Tags"
            items={recommended.tags}
            emptyLabel="No tags"
            // The theme's dark primary is too dim for small text.
            tone="border-primary/15 bg-primary/5 text-primary dark:text-emerald-400"
          />
          <LabelList
            label="Topics"
            items={recommended.topics}
            emptyLabel="No topics"
            tone="border-border bg-muted/60 text-muted-foreground"
          />
        </div>
      </div>
    </section>
  );
}

// The report of an AI problem review, as the review API returns it:
// { status, summary, checks, issues, recommended }.
function ProblemReviewReport({ report }) {
  const { status, summary, checks, issues, recommended } = report;
  const overall = REPORT_STATUSES[status];

  const errors = issues.filter((issue) => issue.severity === "error");
  // Warnings first, then suggestions. Neither blocks the problem.
  const advice = ["warning", "suggestion"].flatMap((severity) =>
    issues.filter((issue) => issue.severity === severity),
  );

  return (
    <article className="@container space-y-5">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">AI Problem Review</h2>
          <ReviewBadge className={overall.badge}>{overall.label}</ReviewBadge>
        </div>
        <p className="mt-3 text-sm/6 text-muted-foreground">{summary}</p>
      </header>

      {/* An unfinished review is unreliable. Showing its checks and issues
          would make them look like faults in the problem. */}
      {status === "review_failed" ? (
        <p className="rounded-lg border border-border bg-muted/40 p-4 text-sm/6">
          This doesn't mean your problem is wrong. The AI couldn't review it
          reliably, so try the review again.
        </p>
      ) : (
        <>
          <ValidationChecks checks={checks} />

          {issues.length > 0 && (
            <div className="space-y-5 border-t border-border pt-5">
              <ProblemReviewIssues title="Blocking errors" issues={errors} />
              <ProblemReviewIssues title="Warnings and suggestions" issues={advice} />
            </div>
          )}

          <Recommendations recommended={recommended} />
        </>
      )}
    </article>
  );
}

export default ProblemReviewReport;

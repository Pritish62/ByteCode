import { useRef, useState } from "react";
import { ScanSearch } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import AIActionButton from "../../components/ai/AIActionButton.jsx";
import AIProblemGenerator from "../../components/ai/AIProblemGenerator.jsx";
import GeneratingState from "../../components/ai/GeneratingState.jsx";
import ProblemReviewReport from "../../components/ai/ProblemReviewReport.jsx";
import ProblemForm from "../../components/problem/ProblemForm.jsx";
import { getErrorMessage as getAIErrorMessage } from "../../features/ai/errors.js";
import { EMPTY_PROBLEM } from "../../features/problems/problemForm.js";
import { reviewProblem } from "../../services/ai.api.js";
import { createProblem } from "../../services/problem.api.js";

const getErrorMessage = (error) => {
  if (!error.response) {
    return "Couldn't reach the server. Nothing was lost, so try again.";
  }

  return (
    error.response.data?.errors?.[0]?.message ||
    error.response.data?.message ||
    "Couldn't create the problem."
  );
};

const REVIEW_ERROR = "Unable to review problem. Please try again.";

// What the problem still needs before the AI can review it. The review API
// checks the same rules as saving.
const getReviewBlocker = (problem) => {
  if (!problem.title) return "Add a title to review the problem.";
  if (!problem.description) return "Add a description to review the problem.";
  if (problem.sampleTestCases.some((example) => !example.input || !example.expectedOutput)) {
    return "Give every example an input and an output, or remove it, to review the problem.";
  }
  return "";
};

function CreateProblemPage() {
  const navigate = useNavigate();
  // The current problem, as ProblemForm reports it. This is what the AI reviews.
  const [formData, setFormData] = useState(EMPTY_PROBLEM);
  // The draft that last filled the form. Unlike formData, it changes only when a
  // draft is used, so it can fill the form without undoing the user's typing.
  const [generatedDraft, setGeneratedDraft] = useState(null);
  const [reviewReport, setReviewReport] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  // Goes up with every review and every change, so that a review started before
  // a change can't show its result afterwards.
  const reviewRun = useRef(0);

  const reviewBlocker = getReviewBlocker(formData);

  // The previous review no longer represents the current problem.
  const invalidateReview = () => {
    reviewRun.current += 1;
    setReviewReport(null);
    setReviewError("");
    setReviewLoading(false);
  };

  const handleFormChange = (updatedData) => {
    setFormData(updatedData);
    invalidateReview();
  };

  // The draft fills the same form, so it goes through the same review.
  const handleGenerated = (generatedProblem) => {
    setGeneratedDraft(generatedProblem);
    setFormData(generatedProblem);
    invalidateReview();
  };

  const handleReview = async () => {
    if (reviewLoading || reviewBlocker) return;

    reviewRun.current += 1;
    const run = reviewRun.current;
    setReviewLoading(true);
    setReviewError("");
    setReviewReport(null);

    try {
      const response = await reviewProblem(formData);
      if (run === reviewRun.current) setReviewReport(response.data.report);
    } catch (error) {
      if (run === reviewRun.current) {
        setReviewError(getAIErrorMessage(error, REVIEW_ERROR));
      }
    } finally {
      if (run === reviewRun.current) setReviewLoading(false);
    }
  };

  // ProblemForm shows the error if this throws.
  const create = async (payload) => {
    const response = await createProblem(payload);
    const problemId = response.data?.problem?._id;

    navigate(problemId ? `/problems/${problemId}` : "/problems", {
      replace: true,
    });
  };

  return (
    <div className="@container mx-auto w-full max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <div>
          <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
            <Link className="hover:text-foreground" to="/problems">
              Problems
            </Link>
            <span className="mx-1.5" aria-hidden="true">
              /
            </span>
            New
          </nav>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">New problem</h1>
        </div>
        <AIProblemGenerator onGenerated={handleGenerated} />
      </header>

      <ProblemForm
        initialValues={generatedDraft}
        onChange={handleFormChange}
        submitLabel="Create problem"
        submittingLabel="Creating…"
        visibilityHint="New problems are saved as drafts, so only you can see them."
        getErrorMessage={getErrorMessage}
        onSubmit={create}
        onCancel={() => navigate("/problems")}
      />

      <section className="mt-8 space-y-4" aria-label="AI review">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/60 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Review with AI</p>
            <p id="review-hint" className="mt-0.5 text-xs text-muted-foreground">
              {reviewBlocker ||
                "Checks the statement, constraints, examples and tags. Any change to the problem clears the review."}
            </p>
          </div>
          <AIActionButton
            type="button"
            className="h-9 px-4"
            Icon={ScanSearch}
            isBusy={reviewLoading}
            busyLabel="Reviewing…"
            disabled={Boolean(reviewBlocker)}
            aria-describedby="review-hint"
            onClick={handleReview}
          >
            Review Problem
          </AIActionButton>
        </div>

        {reviewError && (
          <p
            className="rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            role="alert"
          >
            {reviewError}
          </p>
        )}

        {reviewLoading && (
          <div className="rounded-xl border border-border">
            <GeneratingState title="Reviewing your problem…" />
          </div>
        )}

        {reviewReport && (
          <div className="rounded-xl border border-border p-5">
            <ProblemReviewReport report={reviewReport} />
          </div>
        )}
      </section>
    </div>
  );
}

export default CreateProblemPage;

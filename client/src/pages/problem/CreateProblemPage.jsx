import { useRef, useState } from "react";
import { CircleAlert, CircleCheck, Save, ScanSearch, Timer } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import AIActionButton from "../../components/ai/AIActionButton.jsx";
import AIProblemGenerator from "../../components/ai/AIProblemGenerator.jsx";
import GeneratingState from "../../components/ai/GeneratingState.jsx";
import ProblemReviewReport from "../../components/ai/ProblemReviewReport.jsx";
import ProblemForm from "../../components/problem/ProblemForm.jsx";
import { Button } from "../../components/ui/button.jsx";
import { getErrorMessage as getAIErrorMessage } from "../../features/ai/errors.js";
import { isReviewReport } from "../../features/ai/responses.js";
import {
  cooldownLabel,
  useRateLimitCooldown,
} from "../../features/ai/useRateLimitCooldown.js";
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
    "Couldn't save the problem."
  );
};

const REVIEW_ERROR = "Unable to review problem. Please try again.";

// A review error is either about the problem, which the API's validation
// rejected, or about the review itself, which didn't run or didn't finish.
const serviceError = (message) => ({ kind: "service", messages: [message] });

const toReviewError = (error) => {
  const { status, data } = error.response ?? {};

  if (status === 400 && Array.isArray(data?.errors) && data.errors.length > 0) {
    return {
      kind: "problem",
      messages: [...new Set(data.errors.map((issue) => issue.message))],
    };
  }

  return serviceError(getAIErrorMessage(error, REVIEW_ERROR));
};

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

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

// The title and text of the action bar, for where the review stands.
const describeReview = ({ isReadyToSave, reviewReport, reviewBlocker }) => {
  if (isReadyToSave) {
    const hasAdvice = reviewReport.issues.some((issue) => issue.severity !== "error");

    return {
      tone: "ready",
      title: "Ready to save",
      text: `This version of the problem passed the AI review.${
        hasAdvice ? " Its warnings and suggestions are optional." : ""
      } Any change to it clears the approval.`,
    };
  }

  if (reviewBlocker) {
    return { tone: "idle", title: "Review with AI", text: reviewBlocker };
  }

  if (reviewReport?.status === "needs_revision") {
    const errors = reviewReport.issues.filter((issue) => issue.severity === "error").length;

    return {
      tone: "revise",
      title: "Needs revision",
      text: errors
        ? `Fix the ${plural(errors, "blocking error")} below, then review again.`
        : "Fix the failed checks below, then review again.",
    };
  }

  // Not a verdict on the problem, so it isn't shown as one.
  if (reviewReport?.status === "review_failed") {
    return {
      tone: "idle",
      title: "Review not completed",
      text: "The AI couldn't finish the review. Try again.",
    };
  }

  // A passed review whose approval the server refused, for example because it
  // expired.
  if (reviewReport?.status === "passed") {
    return {
      tone: "idle",
      title: "Review with AI",
      text: "Review the problem again before you save it.",
    };
  }

  return {
    tone: "idle",
    title: "Review with AI",
    text: "The problem needs a passed review before you can save it. Any change to the problem clears the review.",
  };
};

const BAR_TONES = {
  idle: "border-border bg-card/60",
  ready: "border-emerald-500/30 bg-emerald-500/5",
  revise: "border-destructive/25 bg-destructive/5",
};

const TITLE_TONES = {
  idle: "",
  ready: "text-emerald-700 dark:text-emerald-400",
  revise: "text-destructive",
};

const alertClassName =
  "rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive";

function CreateProblemPage() {
  const navigate = useNavigate();
  // The current problem, as ProblemForm reports it. This is what the AI reviews
  // and what is saved.
  const [formData, setFormData] = useState(EMPTY_PROBLEM);
  // Visibility is a setting, not part of the reviewed content, so changing it
  // keeps the review. ProblemForm reports it separately.
  const [isPublic, setIsPublic] = useState(true);
  // The draft that last filled the form. Unlike formData, it changes only when a
  // draft is used, so it can fill the form without undoing the user's typing.
  const [generatedDraft, setGeneratedDraft] = useState(null);
  const [reviewReport, setReviewReport] = useState(null);
  // Only set when the review passed. The server needs it to save the problem,
  // and it is only good for the content that was reviewed.
  const [approvalToken, setApprovalToken] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  // { kind: "problem" | "service", messages } or null.
  const [reviewError, setReviewError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  // Goes up with every review and every change, so that a review started before
  // a change can't show its result afterwards.
  const reviewRun = useRef(0);
  // Set at once, unlike state, so two clicks in the same moment can't both
  // start a request.
  const reviewInFlight = useRef(false);
  const saveInFlight = useRef(false);
  // A rate limit is about the AI service, not the problem, so editing the
  // problem doesn't end the wait.
  const reviewCooldown = useRateLimitCooldown();

  const reviewBlocker = getReviewBlocker(formData);
  const isReadyToSave = Boolean(approvalToken);
  const isCoolingDown = !isReadyToSave && reviewCooldown.secondsLeft > 0;
  const bar = describeReview({ isReadyToSave, reviewReport, reviewBlocker });

  // The previous review no longer represents the current problem, so neither
  // its report nor its approval may be used. A review still running is dropped.
  const invalidateReview = () => {
    reviewRun.current += 1;
    reviewInFlight.current = false;
    setReviewReport(null);
    setApprovalToken(null);
    setReviewError(null);
    setSaveError("");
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
    if (reviewInFlight.current || reviewBlocker || isCoolingDown) return;

    reviewInFlight.current = true;
    reviewRun.current += 1;
    const run = reviewRun.current;
    setReviewLoading(true);
    setReviewError(null);
    setSaveError("");
    setReviewReport(null);
    setApprovalToken(null);

    try {
      const response = await reviewProblem(formData);
      if (run !== reviewRun.current) return;

      const review = response?.data?.review;
      const token = response?.data?.approvalToken;

      if (!review) {
        setReviewError(serviceError("The AI returned no review. Please try again."));
      } else if (!isReviewReport(review)) {
        setReviewError(serviceError("The AI returned an invalid review. Please try again."));
      } else {
        setReviewReport(review);
        // A token only counts together with a passed review.
        setApprovalToken(
          review.status === "passed" && typeof token === "string" ? token : null,
        );
      }
    } catch (error) {
      if (run === reviewRun.current) setReviewError(toReviewError(error));
      reviewCooldown.startIfRateLimited(error);
    } finally {
      if (run === reviewRun.current) {
        reviewInFlight.current = false;
        setReviewLoading(false);
      }
    }
  };

  // Saves exactly the reviewed content. The server checks the approval token
  // against it before saving. The form keeps its values if saving fails.
  const handleSave = async () => {
    if (saveInFlight.current || !approvalToken) return;

    saveInFlight.current = true;
    setSaving(true);
    setSaveError("");

    try {
      const response = await createProblem({ ...formData, isPublic }, approvalToken);
      const problemId = response.data?.problem?._id;

      navigate(problemId ? `/problems/${problemId}` : "/problems", {
        replace: true,
      });
    } catch (error) {
      setSaveError(getErrorMessage(error));

      // The server refused the approval itself, for example because it expired,
      // so the problem has to be reviewed again before it can be saved.
      if (String(error.response?.data?.code ?? "").startsWith("REVIEW_")) {
        setApprovalToken(null);
      }
      saveInFlight.current = false;
      setSaving(false);
    }
  };

  const actionLabel = isReadyToSave
    ? "Save Problem"
    : isCoolingDown
      ? cooldownLabel(reviewCooldown.secondsLeft)
      : reviewReport || reviewError
        ? "Review Again"
        : "Review Problem";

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

      {/* No onSubmit: this page saves the problem itself, after the review. */}
      <ProblemForm
        initialValues={generatedDraft}
        onChange={handleFormChange}
        onVisibilityChange={setIsPublic}
        disabled={saving}
        visibilityHint="New problems are saved as drafts, so only you can see them."
      />

      <section className="mt-8 space-y-4" aria-label="Review and save">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${BAR_TONES[bar.tone]}`}
        >
          <div className="min-w-0 flex-1">
            <p className={`flex items-center gap-1.5 text-sm font-medium ${TITLE_TONES[bar.tone]}`}>
              {bar.tone === "ready" && <CircleCheck className="size-4" aria-hidden="true" />}
              {bar.tone === "revise" && <CircleAlert className="size-4" aria-hidden="true" />}
              {bar.title}
            </p>
            <p id="review-hint" className="mt-0.5 text-xs text-muted-foreground">
              {bar.text}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="h-9 px-4"
              disabled={saving}
              onClick={() => navigate("/problems")}
            >
              Cancel
            </Button>
            {/* One button for every step, so the focus stays on it when Review
                Problem becomes Save Problem. */}
            <AIActionButton
              type="button"
              className="h-9 px-4"
              Icon={isReadyToSave ? Save : isCoolingDown ? Timer : ScanSearch}
              isBusy={isReadyToSave ? saving : reviewLoading}
              busyLabel={isReadyToSave ? "Saving…" : "Reviewing…"}
              disabled={!isReadyToSave && (Boolean(reviewBlocker) || isCoolingDown)}
              aria-describedby="review-hint"
              onClick={isReadyToSave ? handleSave : handleReview}
            >
              {actionLabel}
            </AIActionButton>
          </div>
        </div>

        {saveError && (
          <p className={alertClassName} role="alert">
            {saveError}
          </p>
        )}

        {/* The problem must change before a review can work. */}
        {reviewError?.kind === "problem" && (
          <div
            className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300"
            role="alert"
          >
            <p className="font-medium">Fix the problem before it can be reviewed</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {reviewError.messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </div>
        )}

        {/* The review didn't happen, which says nothing about the problem. */}
        {reviewError?.kind === "service" && (
          <div className={alertClassName} role="alert">
            <p className="font-medium">The review couldn&apos;t be completed</p>
            <p className="mt-0.5">
              {reviewError.messages[0]} This is not a problem with your content.
            </p>
          </div>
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

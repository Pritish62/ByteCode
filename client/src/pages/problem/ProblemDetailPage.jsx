import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Pencil,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import DeleteProblemDialog from "../../components/problem/DeleteProblemDialog.jsx";
import ProblemDescription from "../../components/problem/ProblemDescription.jsx";
import ProblemExamples from "../../components/problem/ProblemExamples.jsx";
import ProblemForm from "../../components/problem/ProblemForm.jsx";
import { useSavedProblems } from "../../features/collection/useSavedProblems.js";
import {
  deleteProblem,
  getProblem,
  updateProblem,
} from "../../services/problem.api.js";

const getErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0]?.message ||
  error.response?.data?.message ||
  error.message ||
  fallback;

const getUpdateError = (error) =>
  getErrorMessage(error, "Unable to update this problem.");

function ProblemDetailPage({ session }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const saved = useSavedProblems();

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchProblem = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        const response = await getProblem(id);

        if (isCurrentRequest) {
          setProblem(response.data?.problem || null);
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          setLoadError(
            getErrorMessage(requestError, "Unable to load this problem."),
          );
          setProblem(null);
        }
      } finally {
        if (isCurrentRequest) {
          setIsLoading(false);
        }
      }
    };

    fetchProblem();

    return () => {
      isCurrentRequest = false;
    };
  }, [id, retryKey]);

  const isOwner =
    Boolean(session?.user?.id) &&
    String(problem?.createdBy) === String(session.user.id);

  const cancelEditing = () => {
    setActionError("");
    setIsEditing(false);
  };

  // ProblemForm shows the error if this throws, and keeps what was typed.
  const saveProblem = async (payload) => {
    setActionError("");
    setIsSaving(true);

    try {
      const response = await updateProblem(id, payload);
      const updatedProblem = response.data?.problem;

      if (updatedProblem) {
        setProblem(updatedProblem);
      }

      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setActionError("");
    setIsDeleting(true);

    try {
      await deleteProblem(id);
      navigate("/problems", { replace: true });
    } catch (requestError) {
      setActionError(
        getErrorMessage(requestError, "Unable to delete this problem."),
      );
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4" aria-busy="true">
        <div className="h-10 w-32 animate-pulse rounded-xl bg-muted" />
        <div className="h-56 animate-pulse rounded-3xl border bg-card/60" />
        <div className="h-48 animate-pulse rounded-2xl border bg-card/60" />
      </div>
    );
  }

  if (loadError || !problem) {
    return (
      <section className="mx-auto grid min-h-96 w-full max-w-3xl place-items-center rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center">
        <div>
          <AlertCircle className="mx-auto size-8 text-destructive" />
          <h1 className="mt-4 text-lg font-semibold">Problem unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {loadError || "The requested problem could not be found."}
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-xl border px-4 text-xs font-medium hover:bg-muted"
              onClick={() => navigate("/problems")}
            >
              <ArrowLeft className="size-3.5" />
              Problems
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground"
              onClick={() => setRetryKey((key) => key + 1)}
            >
              <RefreshCw className="size-3.5" />
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <article className="mx-auto w-full max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-border/70 bg-card/70 px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={() => navigate("/problems")}
        >
          <ArrowLeft className="size-3.5" />
          Back to problems
        </button>

        {isOwner && !isEditing && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-primary/20 bg-primary/10 px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
              onClick={() => {
                setActionError("");
                setIsEditing(true);
              }}
            >
              <Pencil className="size-3.5" />
              Edit
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 text-xs font-medium text-destructive transition-colors hover:bg-destructive/15"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 className="size-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>

      {actionError && (
        <div
          className="flex items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {actionError}
        </div>
      )}

      {isEditing ? (
        <section className="@container rounded-3xl border border-primary/20 bg-card/90 p-5 shadow-xl shadow-primary/5 backdrop-blur md:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-semibold">Edit problem</h1>
              <p className="mt-1 text-xs text-muted-foreground">
                Update the editable problem information.
              </p>
            </div>
            <button
              type="button"
              className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Cancel editing"
              disabled={isSaving}
              onClick={cancelEditing}
            >
              <X className="size-4" />
            </button>
          </div>

          <ProblemForm
            initialValues={problem}
            submitLabel="Save changes"
            submittingLabel="Saving…"
            visibilityHint="Public problems become visible to others after publishing."
            getErrorMessage={getUpdateError}
            onSubmit={saveProblem}
            onCancel={cancelEditing}
          />
        </section>
      ) : (
        <>
          <ProblemDescription problem={problem} saved={saved} />
          <ProblemExamples examples={problem.sampleTestCases} />
        </>
      )}

      <DeleteProblemDialog
        open={showDeleteConfirm}
        title={problem.title}
        isDeleting={isDeleting}
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
      />
    </article>
  );
}

export default ProblemDetailPage;

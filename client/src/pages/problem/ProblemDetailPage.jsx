import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Hash,
  Pencil,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import SaveProblemButton from "../../features/collection/SaveProblemButton.jsx";
import { useSavedProblems } from "../../features/collection/useSavedProblems.js";
import DifficultyBadge from "../../features/problems/DifficultyBadge.jsx";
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

const toEditForm = (problem) => ({
  title: problem.title || "",
  description: problem.description || "",
  difficulty: problem.difficulty || "Easy",
  tags: problem.tags?.join(", ") || "",
  topics: problem.topics?.join(", ") || "",
  constraints: problem.constraints?.join("\n") || "",
  isPublic: problem.isPublic ?? true,
});

const parseCommaSeparated = (value) => [
  ...new Set(
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  ),
];

const parseLines = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const LabelGroup = ({ labels, emptyLabel }) => (
  <div className="flex flex-wrap gap-2">
    {labels?.length ? (
      labels.map((label) => (
        <span
          key={label}
          className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-muted/60 px-2.5 py-1.5 text-xs text-muted-foreground"
        >
          <Hash className="size-3" />
          {label}
        </span>
      ))
    ) : (
      <span className="text-xs text-muted-foreground">{emptyLabel}</span>
    )}
  </div>
);

const inputClassName =
  "w-full rounded-xl border border-input bg-background/75 px-3 text-sm outline-none transition-all focus:border-primary/40 focus:ring-2 focus:ring-primary/15 disabled:opacity-60";

function ProblemDetailPage({ session }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [editForm, setEditForm] = useState(null);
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
        const fetchedProblem = response.data?.problem || null;

        if (isCurrentRequest) {
          setProblem(fetchedProblem);
          setEditForm(fetchedProblem ? toEditForm(fetchedProblem) : null);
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

  const updateEditField = (field, value) => {
    setEditForm((current) => ({ ...current, [field]: value }));
  };

  const cancelEditing = () => {
    setEditForm(toEditForm(problem));
    setActionError("");
    setIsEditing(false);
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setActionError("");

    if (!editForm.title.trim() || !editForm.description.trim()) {
      setActionError("Title and description are required.");
      return;
    }

    const updateData = {
      title: editForm.title.trim(),
      description: editForm.description.trim(),
      difficulty: editForm.difficulty,
      tags: parseCommaSeparated(editForm.tags),
      topics: parseCommaSeparated(editForm.topics),
      constraints: parseLines(editForm.constraints),
      isPublic: editForm.isPublic,
    };

    setIsSaving(true);

    try {
      const response = await updateProblem(id, updateData);
      const updatedProblem = response.data?.problem;

      if (updatedProblem) {
        setProblem(updatedProblem);
        setEditForm(toEditForm(updatedProblem));
      }

      setIsEditing(false);
    } catch (requestError) {
      setActionError(
        getErrorMessage(requestError, "Unable to update this problem."),
      );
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
        <form
          className="space-y-5 rounded-3xl border border-primary/20 bg-card/90 p-5 shadow-xl shadow-primary/5 backdrop-blur md:p-7"
          onSubmit={handleUpdate}
        >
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

          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_12rem]">
            <label className="text-xs font-medium">
              Title
              <input
                className={`${inputClassName} mt-2 h-11`}
                maxLength={200}
                required
                disabled={isSaving}
                value={editForm.title}
                onChange={(event) =>
                  updateEditField("title", event.target.value)
                }
              />
            </label>
            <label className="text-xs font-medium">
              Difficulty
              <select
                className={`${inputClassName} mt-2 h-11`}
                disabled={isSaving}
                value={editForm.difficulty}
                onChange={(event) =>
                  updateEditField("difficulty", event.target.value)
                }
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </label>
          </div>

          <label className="block text-xs font-medium">
            Description
            <textarea
              className={`${inputClassName} mt-2 min-h-44 resize-y py-3 leading-6`}
              required
              disabled={isSaving}
              value={editForm.description}
              onChange={(event) =>
                updateEditField("description", event.target.value)
              }
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-xs font-medium">
              Tags
              <input
                className={`${inputClassName} mt-2 h-11`}
                placeholder="array, hash-map"
                disabled={isSaving}
                value={editForm.tags}
                onChange={(event) =>
                  updateEditField("tags", event.target.value)
                }
              />
            </label>
            <label className="text-xs font-medium">
              Topics
              <input
                className={`${inputClassName} mt-2 h-11`}
                placeholder="Data Structures, Algorithms"
                disabled={isSaving}
                value={editForm.topics}
                onChange={(event) =>
                  updateEditField("topics", event.target.value)
                }
              />
            </label>
          </div>

          <label className="block text-xs font-medium">
            Constraints
            <textarea
              className={`${inputClassName} mt-2 min-h-28 resize-y py-3 leading-6`}
              placeholder="One constraint per line"
              disabled={isSaving}
              value={editForm.constraints}
              onChange={(event) =>
                updateEditField("constraints", event.target.value)
              }
            />
          </label>

          <label className="flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-muted/25 p-4">
            <span>
              <span className="block text-sm font-medium">Public visibility</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Public problems become visible to others after publishing.
              </span>
            </span>
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={editForm.isPublic}
              disabled={isSaving}
              onChange={(event) =>
                updateEditField("isPublic", event.target.checked)
              }
            />
          </label>

          <div className="flex justify-end gap-2 border-t border-border/70 pt-5">
            <button
              type="button"
              className="inline-flex h-10 items-center rounded-xl border px-4 text-xs font-medium hover:bg-muted"
              disabled={isSaving}
              onClick={cancelEditing}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-chart-2 px-5 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 disabled:opacity-60"
              disabled={isSaving}
            >
              <Save className="size-4" />
              {isSaving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <header className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-primary/10 p-6 shadow-xl shadow-primary/5 md:p-8">
            <div className="absolute -right-20 -top-24 size-64 rounded-full bg-primary/15 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <DifficultyBadge difficulty={problem.difficulty} />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                    {problem.isPublic ? (
                      <Eye className="size-3" />
                    ) : (
                      <EyeOff className="size-3" />
                    )}
                    {problem.isPublic ? "Public" : "Private"}
                  </span>
                </div>
                <SaveProblemButton problem={problem} saved={saved} showLabel />
              </div>
              <h1 className="mt-4 text-2xl font-semibold tracking-tight md:text-4xl">
                {problem.title}
              </h1>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                {problem.description}
              </p>
            </div>
          </header>

          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur">
              <h2 className="text-sm font-semibold">Tags</h2>
              <div className="mt-3">
                <LabelGroup labels={problem.tags} emptyLabel="No tags" />
              </div>
            </section>
            <section className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur">
              <h2 className="text-sm font-semibold">Topics</h2>
              <div className="mt-3">
                <LabelGroup labels={problem.topics} emptyLabel="No topics" />
              </div>
            </section>
          </div>

          <section className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur">
            <h2 className="text-sm font-semibold">Constraints</h2>
            {problem.constraints?.length ? (
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {problem.constraints.map((constraint) => (
                  <li key={constraint} className="flex gap-2">
                    <span className="text-primary">•</span>
                    {constraint}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                No constraints provided.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur">
            <h2 className="text-sm font-semibold">Examples</h2>
            {problem.sampleTestCases?.length ? (
              <div className="mt-4 space-y-4">
                {problem.sampleTestCases.map((testCase, index) => (
                  <div
                    key={testCase._id || `${testCase.input}-${index}`}
                    className="rounded-xl border border-border/70 bg-muted/30 p-4"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Example {index + 1}
                    </p>
                    <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs leading-6">
                      Input: {testCase.input}{"\n"}
                      Expected output: {testCase.expectedOutput}
                    </pre>
                    {testCase.explanation && (
                      <p className="mt-3 text-xs leading-5 text-muted-foreground">
                        {testCase.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                No examples provided.
              </p>
            )}
          </section>
        </>
      )}

      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-foreground/25 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-problem-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-border/70 bg-popover p-6 text-popover-foreground shadow-2xl">
            <span className="grid size-11 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              <Trash2 className="size-5" />
            </span>
            <h2 id="delete-problem-title" className="mt-4 text-lg font-semibold">
              Delete this problem?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This permanently removes “{problem.title}”. This action cannot be
              undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-xl border px-4 text-xs font-medium hover:bg-muted"
                disabled={isDeleting}
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-destructive px-4 text-xs font-semibold text-white disabled:opacity-60"
                disabled={isDeleting}
                onClick={handleDelete}
              >
                <Trash2 className="size-3.5" />
                {isDeleting ? "Deleting…" : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export default ProblemDetailPage;

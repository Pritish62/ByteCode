import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Hash, RefreshCw } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import DifficultyBadge from "../components/problem/DifficultyBadge.jsx";
import { getProblem } from "../services/problem.api.js";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Unable to load this problem.";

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

function ProblemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchProblem = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getProblem(id);
        if (isCurrentRequest) {
          setProblem(response.data?.problem || null);
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(getErrorMessage(requestError));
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

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4" aria-busy="true">
        <div className="h-10 w-32 animate-pulse rounded-xl bg-muted" />
        <div className="h-56 animate-pulse rounded-3xl border bg-card/60" />
        <div className="h-48 animate-pulse rounded-2xl border bg-card/60" />
      </div>
    );
  }

  if (error || !problem) {
    return (
      <section className="mx-auto grid min-h-96 w-full max-w-3xl place-items-center rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center">
        <div>
          <AlertCircle className="mx-auto size-8 text-destructive" />
          <h1 className="mt-4 text-lg font-semibold">Problem unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || "The requested problem could not be found."}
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
      <button
        type="button"
        className="inline-flex h-9 items-center gap-2 rounded-xl border border-border/70 bg-card/70 px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="size-3.5" />
        Back to problems
      </button>

      <header className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-primary/10 p-6 shadow-xl shadow-primary/5 md:p-8">
        <div className="absolute -right-20 -top-24 size-64 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative">
          <DifficultyBadge difficulty={problem.difficulty} />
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

      {problem.constraints?.length > 0 && (
        <section className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur">
          <h2 className="text-sm font-semibold">Constraints</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {problem.constraints.map((constraint) => (
              <li key={constraint} className="flex gap-2">
                <span className="text-primary">•</span>
                {constraint}
              </li>
            ))}
          </ul>
        </section>
      )}

      {problem.sampleTestCases?.length > 0 && (
        <section className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur">
          <h2 className="text-sm font-semibold">Sample test cases</h2>
          <div className="mt-4 space-y-4">
            {problem.sampleTestCases.map((testCase, index) => (
              <div
                key={testCase._id || `${testCase.input}-${index}`}
                className="rounded-xl border border-border/70 bg-muted/30 p-4"
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Example {index + 1}
                </p>
                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs">
                  Input: {testCase.input}{"\n"}
                  Output: {testCase.expectedOutput}
                </pre>
                {testCase.explanation && (
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    {testCase.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export default ProblemDetailsPage;

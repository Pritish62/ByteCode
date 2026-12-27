import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ListTodo, RefreshCw, SearchX } from "lucide-react";

import ProblemFilters from "../components/problem/ProblemFilters.jsx";
import ProblemList from "../components/problem/ProblemList.jsx";
import ProblemSearch from "../components/problem/ProblemSearch.jsx";
import { useSavedProblems } from "../features/collection/useSavedProblems.js";
import { collectLabels, filterProblems } from "../features/problems/filters.js";
import { listProblems } from "../services/problem.api.js";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Unable to load problems. Please try again.";

function ProblemListSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading problems" aria-busy="true">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="h-20 animate-pulse rounded-2xl border border-border/60 bg-card/60"
        />
      ))}
    </div>
  );
}

function ProblemsPage() {
  const [problems, setProblems] = useState([]);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [tag, setTag] = useState("");
  const [topic, setTopic] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const saved = useSavedProblems();

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchProblems = async () => {
      setIsLoading(true);
      setError("");

      try {
        const filters = difficulty === "All" ? {} : { difficulty };
        const response = await listProblems(filters);

        if (isCurrentRequest) {
          setProblems(response.data?.problems || []);
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(getErrorMessage(requestError));
          setProblems([]);
        }
      } finally {
        if (isCurrentRequest) {
          setIsLoading(false);
        }
      }
    };

    fetchProblems();

    return () => {
      isCurrentRequest = false;
    };
  }, [difficulty, retryKey]);

  const visibleProblems = useMemo(
    () => filterProblems(problems, { search, tag, topic }),
    [problems, search, tag, topic],
  );
  const tagOptions = useMemo(
    () => collectLabels(problems, "tags", tag),
    [problems, tag],
  );
  const topicOptions = useMemo(
    () => collectLabels(problems, "topics", topic),
    [problems, topic],
  );

  const hasActiveFilters = Boolean(search || difficulty !== "All" || tag || topic);

  const clearFilters = () => {
    setSearch("");
    setDifficulty("All");
    setTag("");
    setTopic("");
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <header className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-primary/10 p-6 shadow-xl shadow-primary/5">
        <div className="absolute -right-16 -top-20 size-52 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
              <ListTodo className="size-3.5" />
              Problem library
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
              Explore coding problems
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Search the library, filter by difficulty, and open a problem to
              view its complete details.
            </p>
          </div>
          {!isLoading && !error && (
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">
                {visibleProblems.length}
              </span>{" "}
              {visibleProblems.length === 1 ? "problem" : "problems"}
            </p>
          )}
        </div>
      </header>

      <ProblemFilters
        difficulty={difficulty}
        tag={tag}
        topic={topic}
        tagOptions={tagOptions}
        topicOptions={topicOptions}
        onDifficultyChange={setDifficulty}
        onTagChange={setTag}
        onTopicChange={setTopic}
        canClear={hasActiveFilters}
        onClear={clearFilters}
      >
        <ProblemSearch value={search} onChange={setSearch} />
      </ProblemFilters>

      {isLoading ? (
        <ProblemListSkeleton />
      ) : error ? (
        <section className="grid min-h-72 place-items-center rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center">
          <div>
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-5" />
            </span>
            <h2 className="mt-4 text-sm font-semibold">Could not load problems</h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-muted-foreground">
              {error}
            </p>
            <button
              type="button"
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-85"
              onClick={() => setRetryKey((key) => key + 1)}
            >
              <RefreshCw className="size-3.5" />
              Try again
            </button>
          </div>
        </section>
      ) : visibleProblems.length === 0 ? (
        <section className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center">
          <div>
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <SearchX className="size-5" />
            </span>
            <h2 className="mt-4 text-sm font-semibold">
              {hasActiveFilters ? "No matching problems" : "No problems yet"}
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              {hasActiveFilters
                ? "Try changing your search or filters."
                : "Published problems will appear here when they are available."}
            </p>
          </div>
        </section>
      ) : (
        <ProblemList problems={visibleProblems} saved={saved} />
      )}
    </div>
  );
}

export default ProblemsPage;

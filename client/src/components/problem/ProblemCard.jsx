import { ArrowUpRight, Hash } from "lucide-react";
import { Link } from "react-router-dom";

import DifficultyBadge from "./DifficultyBadge.jsx";
import SaveToCollectionButton from "./SaveToCollectionButton.jsx";

const renderLabels = (labels, tone) =>
  labels?.slice(0, 3).map((label) => (
    <span
      key={label}
      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] ${tone}`}
    >
      <Hash className="size-2.5" />
      {label}
    </span>
  ));

function ProblemCard({ problem, saved }) {
  const problemId = problem._id || problem.id;

  // The title link covers the whole card. The save button sits above it,
  // because a button cannot be nested inside a link.
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 has-[h2_a:focus-visible]:ring-2 has-[h2_a:focus-visible]:ring-ring">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary via-chart-2 to-transparent opacity-70" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <h2 className="text-sm font-semibold leading-6 transition-colors group-hover:text-primary">
            <Link
              to={`/problems/${problemId}`}
              className="outline-none after:absolute after:inset-0"
            >
              {problem.title}
            </Link>
          </h2>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>
        <div className="relative z-10 shrink-0">
          <SaveToCollectionButton problem={problem} saved={saved} />
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Tags
          </p>
          <div className="flex flex-wrap gap-1.5">
            {problem.tags?.length ? (
              renderLabels(
                problem.tags,
                "border-primary/15 bg-primary/5 text-primary",
              )
            ) : (
              <span className="text-xs text-muted-foreground">No tags</span>
            )}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Topics
          </p>
          <div className="flex flex-wrap gap-1.5">
            {problem.topics?.length ? (
              renderLabels(
                problem.topics,
                "border-border bg-muted/60 text-muted-foreground",
              )
            ) : (
              <span className="text-xs text-muted-foreground">No topics</span>
            )}
          </div>
        </div>
      </div>

      <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-primary">
        View problem
        <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </article>
  );
}

export default ProblemCard;

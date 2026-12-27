import { Eye, EyeOff, Hash } from "lucide-react";

import DifficultyBadge from "./DifficultyBadge.jsx";
import SaveToCollectionButton from "./SaveToCollectionButton.jsx";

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

// The problem statement: heading, description, tags, topics and constraints.
function ProblemDescription({ problem, saved }) {
  return (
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
            <SaveToCollectionButton problem={problem} saved={saved} showLabel />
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
    </>
  );
}

export default ProblemDescription;

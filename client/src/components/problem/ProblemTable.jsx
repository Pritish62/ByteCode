import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import DifficultyBadge from "./DifficultyBadge.jsx";
import SaveToCollectionButton from "./SaveToCollectionButton.jsx";

const LabelList = ({ labels, emptyLabel }) => (
  <div className="flex max-w-sm flex-wrap gap-1.5">
    {labels?.length ? (
      labels.slice(0, 3).map((label) => (
        <span
          key={label}
          className="rounded-md border border-border/70 bg-muted/60 px-2 py-1 text-[10px] text-muted-foreground"
        >
          {label}
        </span>
      ))
    ) : (
      <span className="text-xs text-muted-foreground">{emptyLabel}</span>
    )}
  </div>
);

function ProblemTable({ problems, saved }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/80 shadow-sm backdrop-blur">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border/70 bg-muted/35 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              <th className="px-5 py-3 font-semibold">Problem</th>
              <th className="px-5 py-3 font-semibold">Difficulty</th>
              <th className="px-5 py-3 font-semibold">Tags</th>
              <th className="px-5 py-3 font-semibold">Topics</th>
              <th className="w-px px-5 py-3" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {problems.map((problem) => {
              const problemId = problem._id || problem.id;

              return (
                <tr
                  key={problemId}
                  className="group border-b border-border/50 transition-colors last:border-b-0 hover:bg-primary/[0.04]"
                >
                  <td className="px-5 py-4">
                    <Link
                      to={`/problems/${problemId}`}
                      className="text-sm font-medium transition-colors group-hover:text-primary focus-visible:outline-none focus-visible:underline"
                    >
                      {problem.title}
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </td>
                  <td className="px-5 py-4">
                    <LabelList labels={problem.tags} emptyLabel="No tags" />
                  </td>
                  <td className="px-5 py-4">
                    <LabelList labels={problem.topics} emptyLabel="No topics" />
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/problems/${problemId}`}
                        className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label={`Open ${problem.title}`}
                      >
                        <ArrowUpRight className="size-4" />
                      </Link>
                      {/* Fixed width, so the arrows line up whether or not it says "Saved". */}
                      <div className="flex w-21 justify-end">
                        <SaveToCollectionButton problem={problem} saved={saved} />
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ProblemTable;

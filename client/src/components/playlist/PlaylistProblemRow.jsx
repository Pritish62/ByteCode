import { ArrowUpRight, X } from "lucide-react";
import { Link } from "react-router-dom";

import DifficultyBadge from "../../features/problems/DifficultyBadge.jsx";
import { Button } from "../ui/button.jsx";
import PracticeStatus from "./PracticeStatus.jsx";
import SourceBadge from "./SourceBadge.jsx";

function Labels({ title, values }) {
  if (values.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] text-muted-foreground">{title}:</span>
      {values.map((value) => (
        <span
          key={value}
          className="rounded-full border border-border px-2 py-0.5 text-[11px] break-all text-muted-foreground"
        >
          {value}
        </span>
      ))}
    </div>
  );
}

// One problem in a playlist. `item` comes from toPlaylistItem().
function PlaylistProblemRow({ item, onRemove }) {
  const name = item.title || "this problem";

  return (
    <li className="flex items-start justify-between gap-3 px-4 py-4">
      <div className="min-w-0 flex-1 space-y-2">
        {item.isAvailable ? (
          <h3 className="text-sm font-semibold break-words">
            {item.problemPath ? (
              <Link className="hover:text-primary hover:underline dark:hover:text-emerald-400" to={item.problemPath}>
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </h3>
        ) : (
          <h3 className="text-sm text-muted-foreground italic">
            This problem is no longer available
          </h3>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <SourceBadge sourceType={item.sourceType} />
          {item.difficulty && <DifficultyBadge difficulty={item.difficulty} />}
          <PracticeStatus status={item.status} />
          {/* toRow() says "External" when no source was named. */}
          {item.sourceType === "external" && item.sourceName !== "External" && (
            <span className="text-muted-foreground">from {item.sourceName}</span>
          )}
        </div>

        <Labels title="Tags" values={item.tags} />
        <Labels title="Topics" values={item.topics} />
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {item.sourceUrl && (
          <a
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Source
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Remove ${name} from playlist`}
          title="Remove from playlist"
          onClick={() => onRemove(item)}
        >
          <X />
        </Button>
      </div>
    </li>
  );
}

export default PlaylistProblemRow;

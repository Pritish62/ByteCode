import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import DifficultyBadge from "../../components/problem/DifficultyBadge.jsx";
import NotesEditor from "./NotesEditor.jsx";
import RemoveEntryButton from "./RemoveEntryButton.jsx";
import StatusSelect from "./StatusSelect.jsx";

const MAX_LABELS = 5;

const dateFormat = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const actionClassName =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring";

function CollectionRow({ row, onStatusChange, onSaveNotes, onRemove }) {
  const hiddenLabels = row.labels.length - MAX_LABELS;
  const name = row.title || "this entry";

  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:justify-between">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {row.isAvailable ? (
            <h2 className="min-w-0 text-sm font-semibold break-words">
              {row.problemPath ? (
                <Link className="hover:text-primary hover:underline" to={row.problemPath}>
                  {row.title}
                </Link>
              ) : (
                row.title
              )}
            </h2>
          ) : (
            <h2 className="text-sm text-muted-foreground italic">
              This problem is no longer available
            </h2>
          )}
          {row.difficulty && <DifficultyBadge difficulty={row.difficulty} />}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <StatusSelect
            value={row.status}
            label={`Practice status for ${name}`}
            onChange={(status) => onStatusChange(row, status)}
          />
          <span>{row.sourceName}</span>
          <span>Saved {dateFormat.format(new Date(row.savedAt))}</span>
        </div>

        {row.description && (
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {row.description}
          </p>
        )}

        <NotesEditor
          notes={row.notes}
          title={name}
          onSave={(notes) => onSaveNotes(row, notes)}
        />

        {row.labels.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {row.labels.slice(0, MAX_LABELS).map((label) => (
              <li
                key={label}
                className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {label}
              </li>
            ))}
            {hiddenLabels > 0 && (
              <li className="py-0.5 text-[11px] text-muted-foreground">
                +{hiddenLabels}
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="flex shrink-0 items-start gap-1.5">
        {row.problemPath && (
          <Link className={actionClassName} to={row.problemPath}>
            Open
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        )}
        {row.sourceUrl && (
          <a
            className={actionClassName}
            href={row.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Source
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        )}
        <RemoveEntryButton row={row} onRemove={onRemove} />
      </div>
    </li>
  );
}

export default CollectionRow;

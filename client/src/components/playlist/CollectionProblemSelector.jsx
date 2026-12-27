import { useState } from "react";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";

import DifficultyBadge from "../../features/problems/DifficultyBadge.jsx";
import { Button } from "../ui/button.jsx";
import { Input } from "../ui/input.jsx";
import PracticeStatus from "./PracticeStatus.jsx";
import SourceBadge from "./SourceBadge.jsx";

const linkClassName =
  "font-medium text-primary underline-offset-4 hover:underline dark:text-emerald-400";

function Message({ children }) {
  return (
    <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-xs leading-5 text-muted-foreground">
      {children}
    </p>
  );
}

function PickerRow({ item, isAdded, isSelected, disabled, onToggle }) {
  return (
    <li>
      <label
        className={`flex items-start gap-3 px-3 py-2.5 ${
          isAdded ? "opacity-60" : "cursor-pointer hover:bg-muted/50"
        }`}
      >
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-primary dark:accent-emerald-500"
          checked={isAdded || isSelected}
          disabled={isAdded || disabled}
          onChange={() => onToggle(item.id)}
          aria-labelledby={`pick-${item.id}-title`}
          aria-describedby={`pick-${item.id}-details`}
        />
        <span className="min-w-0 flex-1 space-y-1.5">
          <span id={`pick-${item.id}-title`} className="block text-xs font-medium break-words">
            {item.title}
          </span>
          <span id={`pick-${item.id}-details`} className="flex flex-wrap items-center gap-1.5">
            <SourceBadge sourceType={item.sourceType} />
            {item.difficulty && <DifficultyBadge difficulty={item.difficulty} />}
            <PracticeStatus status={item.status} />
            {isAdded && <span className="sr-only">Already added</span>}
          </span>
        </span>
        {isAdded && (
          <span className="shrink-0 text-[11px] font-medium text-muted-foreground" aria-hidden="true">
            Added
          </span>
        )}
      </label>
    </li>
  );
}

// Search and checkbox list over the saved problems. It only displays: loading,
// selection and saving belong to the parent.
function CollectionProblemSelector({
  items,
  isCollectionEmpty,
  isLoading,
  loadError,
  onRetry,
  addedIds,
  selectedIds,
  disabled,
  onToggle,
}) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matching = items.filter((item) => item.title.toLowerCase().includes(query));

  if (isLoading) {
    return (
      <div className="space-y-2" aria-busy="true" aria-label="Loading your collection">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-12 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-3 text-center">
        <Message>Couldn't load your collection. {loadError}</Message>
        <Button type="button" variant="outline" size="lg" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (isCollectionEmpty) {
    return (
      <Message>
        Your collection is empty. Save one from{" "}
        <Link className={linkClassName} to="/problems">
          Problems
        </Link>{" "}
        or add an external one in{" "}
        <Link className={linkClassName} to="/collection">
          My Collection
        </Link>
        .
      </Message>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          className="h-9 bg-background pl-8"
          placeholder="Search your collection"
          aria-label="Search your collection"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {items.every((item) => addedIds.has(item.id)) && (
        <p className="text-xs text-muted-foreground">
          Everything in your collection is already in this playlist.
        </p>
      )}

      {matching.length === 0 ? (
        <Message>No saved problem matches your search.</Message>
      ) : (
        <ul className="max-h-[45vh] divide-y divide-border overflow-y-auto rounded-lg border border-border">
          {matching.map((item) => (
            <PickerRow
              key={item.id}
              item={item}
              isAdded={addedIds.has(item.id)}
              isSelected={selectedIds.has(item.id)}
              disabled={disabled}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default CollectionProblemSelector;

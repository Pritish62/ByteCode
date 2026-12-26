import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "../../components/ui/button.jsx";
import AddExternalDialog from "../../features/collection/AddExternalDialog.jsx";
import CollectionFilters from "../../features/collection/CollectionFilters.jsx";
import CollectionRow from "../../features/collection/CollectionRow.jsx";
import CollectionStats from "../../features/collection/CollectionStats.jsx";
import {
  EMPTY_FILTERS,
  filterRows,
  toRow,
} from "../../features/collection/entries.js";
import { useCollection } from "../../features/collection/useCollection.js";

function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-6 py-12 text-center">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{text}</p>
      <div className="mt-4">{action}</div>
    </div>
  );
}

function CollectionPage() {
  const {
    entries,
    isLoading,
    loadError,
    reload,
    addEntry,
    changeStatus,
    saveNotes,
    removeEntry,
  } = useCollection();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [isAdding, setIsAdding] = useState(false);

  const rows = useMemo(() => entries.map(toRow), [entries]);
  const visibleRows = useMemo(() => filterRows(rows, filters), [rows, filters]);
  const isFiltered = Object.keys(EMPTY_FILTERS).some(
    (key) => filters[key] !== EMPTY_FILTERS[key],
  );

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  // Filters are cleared so the new entry is visible at the top.
  const handleCreated = (entry) => {
    addEntry(entry);
    setFilters(EMPTY_FILTERS);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4" aria-busy="true" aria-label="Loading collection">
          <div className="h-24 animate-pulse rounded-lg bg-muted" />
          <div className="h-9 animate-pulse rounded-md bg-muted" />
          <div className="h-64 animate-pulse rounded-lg bg-muted" />
        </div>
      );
    }

    if (loadError) {
      return (
        <EmptyState
          title="Couldn't load your collection"
          text={loadError}
          action={
            <Button variant="outline" size="lg" onClick={reload}>
              Try again
            </Button>
          }
        />
      );
    }

    if (rows.length === 0) {
      return (
        <EmptyState
          title="Nothing saved yet"
          text="Add a question you found on another site or got in an interview."
          action={
            <Button variant="outline" size="lg" onClick={() => setIsAdding(true)}>
              <Plus data-icon="inline-start" />
              Add external problem
            </Button>
          }
        />
      );
    }

    return (
      <>
        <CollectionStats rows={rows} />

        <section className="space-y-3" aria-label="Saved problems">
          <CollectionFilters
            filters={filters}
            isFiltered={isFiltered}
            onChange={updateFilter}
            onClear={() => setFilters(EMPTY_FILTERS)}
          />

          <p className="text-xs text-muted-foreground" role="status">
            {isFiltered
              ? `${visibleRows.length} of ${rows.length} problems`
              : `${rows.length} ${rows.length === 1 ? "problem" : "problems"}, newest first`}
          </p>

          {visibleRows.length === 0 ? (
            <EmptyState
              title="No matches"
              text="No saved problems match these filters."
              action={
                <Button variant="outline" size="lg" onClick={() => setFilters(EMPTY_FILTERS)}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
              {visibleRows.map((row) => (
                <CollectionRow
                  key={row.id}
                  row={row}
                  onStatusChange={changeStatus}
                  onSaveNotes={saveNotes}
                  onRemove={removeEntry}
                />
              ))}
            </ul>
          )}
        </section>
      </>
    );
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">My Collection</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Problems you saved to practice or revisit.
          </p>
        </div>
        <Button className="h-9 gap-1.5 px-3" disabled={isLoading} onClick={() => setIsAdding(true)}>
          <Plus />
          Add external problem
        </Button>
      </header>

      {renderContent()}

      <AddExternalDialog
        open={isAdding}
        onOpenChange={setIsAdding}
        onCreated={handleCreated}
      />
    </div>
  );
}

export default CollectionPage;

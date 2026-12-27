import { useState } from "react";
import { ListMusic, Plus } from "lucide-react";

import { Button } from "../ui/button.jsx";
import EmptyState from "./EmptyState.jsx";
import PlaylistProblemRow from "./PlaylistProblemRow.jsx";
import RemoveProblemDialog from "./RemoveProblemDialog.jsx";

// The problems in one playlist: the rows, the empty state and removal.
function PlaylistProblemList({ items, onAdd, onRemove }) {
  // The item stays set while its dialog closes, so the dialog text does not
  // change during the closing animation.
  const [removal, setRemoval] = useState({ open: false, item: null });

  const addButton = (variant) => (
    <Button variant={variant} size="lg" onClick={onAdd}>
      <Plus data-icon="inline-start" />
      Add Problems
    </Button>
  );

  return (
    <>
      {items.length === 0 ? (
        <EmptyState
          Icon={ListMusic}
          title="No problems in this playlist yet"
          text="Add problems from your Personal Collection to practice them together."
          action={addButton("default")}
        />
      ) : (
        <section className="space-y-3" aria-labelledby="playlist-problems">
          <div className="flex items-center justify-between gap-3">
            <h2 id="playlist-problems" className="text-sm font-semibold">
              Problems
            </h2>
            {addButton("outline")}
          </div>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {items.map((item) => (
              <PlaylistProblemRow
                key={item.id}
                item={item}
                onRemove={(target) => setRemoval({ open: true, item: target })}
              />
            ))}
          </ul>
        </section>
      )}

      <RemoveProblemDialog
        open={removal.open}
        item={removal.item}
        onOpenChange={(open) => setRemoval((current) => ({ ...current, open }))}
        onConfirm={onRemove}
      />
    </>
  );
}

export default PlaylistProblemList;

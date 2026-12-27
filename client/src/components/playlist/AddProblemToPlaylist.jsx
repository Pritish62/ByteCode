import { useState } from "react";
import { LoaderCircle } from "lucide-react";

import { getErrorMessage } from "../../features/collection/errors.js";
import { useCollection } from "../../features/collection/useCollection.js";
import { toPlaylistItem } from "../../features/playlist/items.js";
import { toast } from "../../lib/toast.js";
import { Button } from "../ui/button.jsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog.jsx";
import CollectionProblemSelector from "./CollectionProblemSelector.jsx";

const countOf = (count) => `${count} ${count === 1 ? "problem" : "problems"}`;

// What happened to the entries that were skipped, if any.
const describeSkipped = ({ present, missing }) =>
  [
    present.length && `${present.length} already in the playlist.`,
    missing.length && `${missing.length} no longer in your collection.`,
  ]
    .filter(Boolean)
    .join(" ");

const describeFailure = ({ added, error }, total) => {
  const reason =
    error.response?.status >= 500
      ? "Try again in a moment."
      : getErrorMessage(error, "Try again.");

  return added.length
    ? `Added ${added.length} of ${total}. The rest are still selected. ${reason}`
    : `Couldn't add the selected problems. ${reason}`;
};

// Mounted each time the dialog opens, so the collection is read fresh and
// nothing stays selected from before.
function Selection({ addedIds, onAdd, onClose, isSubmitting, onSubmittingChange }) {
  const { entries, isLoading, loadError, reload } = useCollection();
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState("");

  // A platform entry whose problem is gone cannot be picked.
  const items = entries.map(toPlaylistItem).filter((item) => item.isAvailable);
  // In list order. Searching does not drop a selection that is out of view.
  const selected = items
    .filter((item) => selectedIds.has(item.id) && !addedIds.has(item.id))
    .map((item) => item.id);

  const toggle = (itemId) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (!next.delete(itemId)) next.add(itemId);
      return next;
    });
  };

  const addSelected = async () => {
    const total = selected.length;
    onSubmittingChange(true);
    setError("");

    const result = await onAdd(selected, (current) => setProgress({ current, total }));

    onSubmittingChange(false);
    if (result.missing.length > 0) reload();

    if (result.error) {
      // Only what was not added stays selected, so one click retries it.
      setSelectedIds(new Set(result.failed));
      setError(describeFailure(result, total));
      return;
    }

    toast.add({
      type: result.added.length ? "success" : "info",
      title: result.added.length
        ? `Added ${countOf(result.added.length)}`
        : "Nothing new to add",
      description: describeSkipped(result) || undefined,
    });
    onClose();
  };

  return (
    <>
      <CollectionProblemSelector
        items={items}
        isCollectionEmpty={entries.length === 0}
        isLoading={isLoading}
        loadError={loadError}
        onRetry={reload}
        addedIds={addedIds}
        selectedIds={selectedIds}
        disabled={isSubmitting}
        onToggle={toggle}
      />

      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <DialogClose
          disabled={isSubmitting}
          render={<Button type="button" variant="ghost" size="lg" />}
        >
          Cancel
        </DialogClose>
        <Button
          type="button"
          size="lg"
          disabled={isSubmitting || selected.length === 0}
          onClick={addSelected}
        >
          {isSubmitting && (
            <LoaderCircle className="animate-spin" data-icon="inline-start" aria-hidden="true" />
          )}
          {isSubmitting
            ? `Adding ${progress.current} of ${progress.total}…`
            : `Add Selected${selected.length ? ` (${selected.length})` : ""}`}
        </Button>
      </div>
    </>
  );
}

function AddProblemToPlaylist({ open, addedIds, onOpenChange, onAdd }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Escape and the backdrop must not close the dialog while entries are being
  // added, because this is where a failure is reported.
  const handleOpenChange = (next) => {
    if (!isSubmitting) onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg" showCloseButton={!isSubmitting}>
        <div className="pr-8">
          <DialogTitle>Add Problems</DialogTitle>
          <DialogDescription className="mt-1">
            Select problems from your Personal Collection.
          </DialogDescription>
        </div>
        <Selection
          addedIds={addedIds}
          onAdd={onAdd}
          onClose={() => onOpenChange(false)}
          isSubmitting={isSubmitting}
          onSubmittingChange={setIsSubmitting}
        />
      </DialogContent>
    </Dialog>
  );
}

export default AddProblemToPlaylist;

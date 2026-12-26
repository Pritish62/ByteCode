import { useState } from "react";
import { Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../components/ui/alert-dialog.jsx";
import { Button } from "../../components/ui/button.jsx";
import { getErrorMessage } from "./errors.js";

const describe = (row) => {
  if (!row.isAvailable) {
    return "This entry and your notes for it will be removed from your collection.";
  }
  if (row.sourceType === "platform") {
    return "It will be removed from your collection along with your notes. The problem itself stays in the library.";
  }
  return "This deletes the saved question and your notes. You can't undo it.";
};

function RemoveEntryButton({ row, onRemove }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState("");
  const name = row.title || "this entry";

  const handleOpenChange = (open) => {
    if (isRemoving) return;
    setError("");
    setIsOpen(open);
  };

  const confirm = async () => {
    setIsRemoving(true);
    setError("");

    try {
      // On success the row, and this dialog with it, leaves the list.
      await onRemove(row);
    } catch (removeError) {
      setError(getErrorMessage(removeError, "Couldn't remove it."));
      setIsRemoving(false);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            aria-label={`Remove ${name} from collection`}
            title="Remove from collection"
          />
        }
      >
        <Trash2 />
      </AlertDialogTrigger>

      <AlertDialogContent>
        <div className="space-y-1.5">
          <AlertDialogTitle className="break-words">
            Remove {row.title ? `“${row.title}”` : "this entry"}?
          </AlertDialogTitle>
          <AlertDialogDescription>{describe(row)}</AlertDialogDescription>
        </div>

        {error && (
          <p className="text-xs text-destructive" role="alert">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <AlertDialogCancel size="lg" disabled={isRemoving}>
            Cancel
          </AlertDialogCancel>
          <Button variant="destructive" size="lg" disabled={isRemoving} onClick={confirm}>
            {isRemoving ? "Removing…" : "Remove"}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default RemoveEntryButton;

import { useState } from "react";
import { LoaderCircle } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "../ui/alert-dialog.jsx";
import { Button } from "../ui/button.jsx";

function RemoveConfirmation({ item, isRemoving, onRemovingChange, onConfirm, onClose }) {
  const name = item.title ? `“${item.title}”` : "this problem";

  // onConfirm reports its own failures with a toast, so the dialog just closes.
  const confirm = async () => {
    onRemovingChange(true);

    try {
      await onConfirm(item.id); // the SavedProblem ID, never the Problem ID
    } finally {
      onRemovingChange(false);
      onClose();
    }
  };

  return (
    <>
      <div className="space-y-1.5">
        <AlertDialogTitle className="break-words">Remove {name} from this playlist?</AlertDialogTitle>
        <AlertDialogDescription>
          It stays in your Personal Collection, so you can add it again.
        </AlertDialogDescription>
      </div>

      <div className="flex justify-end gap-2">
        <AlertDialogCancel size="lg" disabled={isRemoving}>
          Cancel
        </AlertDialogCancel>
        <Button variant="destructive" size="lg" disabled={isRemoving} onClick={confirm}>
          {isRemoving && (
            <LoaderCircle className="animate-spin" data-icon="inline-start" aria-hidden="true" />
          )}
          {isRemoving ? "Removing…" : "Remove"}
        </Button>
      </div>
    </>
  );
}

function RemoveProblemDialog({ open, item, onOpenChange, onConfirm }) {
  const [isRemoving, setIsRemoving] = useState(false);

  // As with the other dialogs, it cannot be dismissed while the request runs.
  const handleOpenChange = (next) => {
    if (!isRemoving) onOpenChange(next);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        {item && (
          <RemoveConfirmation
            key={item.id}
            item={item}
            isRemoving={isRemoving}
            onRemovingChange={setIsRemoving}
            onConfirm={onConfirm}
            onClose={() => onOpenChange(false)}
          />
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default RemoveProblemDialog;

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
import { getErrorMessage } from "../../features/collection/errors.js";

function DeleteConfirmation({ playlist, isDeleting, onDeletingChange, onConfirm, onClose }) {
  const [error, setError] = useState("");

  const confirm = async () => {
    onDeletingChange(true);
    setError("");

    try {
      await onConfirm(playlist);
      onClose();
    } catch (deleteError) {
      const fallback = "Couldn't delete the playlist.";
      setError(
        deleteError.response?.status >= 500
          ? `${fallback} Try again in a moment.`
          : getErrorMessage(deleteError, fallback),
      );
    } finally {
      onDeletingChange(false);
    }
  };

  return (
    <>
      <div className="space-y-1.5">
        <AlertDialogTitle className="break-words">Delete “{playlist.name}”?</AlertDialogTitle>
        <AlertDialogDescription>
          Deleting this playlist won’t delete its saved problems. They stay in your Personal
          Collection.
        </AlertDialogDescription>
      </div>

      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <AlertDialogCancel size="lg" disabled={isDeleting}>
          Cancel
        </AlertDialogCancel>
        <Button variant="destructive" size="lg" disabled={isDeleting} onClick={confirm}>
          {isDeleting && (
            <LoaderCircle className="animate-spin" data-icon="inline-start" aria-hidden="true" />
          )}
          {isDeleting ? "Deleting…" : "Delete Playlist"}
        </Button>
      </div>
    </>
  );
}

function DeletePlaylistDialog({ open, playlist, onOpenChange, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false);

  // Escape must not close the dialog during a delete, because this is where a
  // failure is reported.
  const handleOpenChange = (next) => {
    if (!isDeleting) onOpenChange(next);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        {playlist && (
          <DeleteConfirmation
            key={playlist._id}
            playlist={playlist}
            isDeleting={isDeleting}
            onDeletingChange={setIsDeleting}
            onConfirm={onConfirm}
            onClose={() => onOpenChange(false)}
          />
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeletePlaylistDialog;

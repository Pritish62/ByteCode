import { useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog.jsx";
import PlaylistForm from "./PlaylistForm.jsx";

// The dialog around PlaylistForm, shared by CreatePlaylistDialog and
// EditPlaylistDialog.
function PlaylistFormDialog({ open, title, text, playlist, onOpenChange, onSubmit }) {
  const [isSaving, setIsSaving] = useState(false);

  // Escape and the backdrop must not close the dialog during a save, because
  // this is where a failure is reported.
  const handleOpenChange = (next) => {
    if (!isSaving) onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton={!isSaving}>
        <div className="pr-8">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="mt-1">{text}</DialogDescription>
        </div>
        <PlaylistForm
          key={playlist?._id ?? "new"}
          playlist={playlist}
          isSaving={isSaving}
          onSavingChange={setIsSaving}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export default PlaylistFormDialog;

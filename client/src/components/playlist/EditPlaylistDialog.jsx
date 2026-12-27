import PlaylistFormDialog from "./PlaylistFormDialog.jsx";

// `playlist` stays set while the dialog closes, so its fields do not change.
function EditPlaylistDialog({ open, playlist, onOpenChange, onSubmit }) {
  return (
    <PlaylistFormDialog
      open={open}
      title="Edit Playlist"
      text="Update the name or description of your playlist."
      playlist={playlist}
      onOpenChange={onOpenChange}
      onSubmit={onSubmit}
    />
  );
}

export default EditPlaylistDialog;

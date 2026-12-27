import PlaylistFormDialog from "./PlaylistFormDialog.jsx";

function CreatePlaylistDialog({ open, onOpenChange, onSubmit }) {
  return (
    <PlaylistFormDialog
      open={open}
      title="Create New Playlist"
      text="Create a collection to organize your coding problems."
      playlist={null}
      onOpenChange={onOpenChange}
      onSubmit={onSubmit}
    />
  );
}

export default CreatePlaylistDialog;

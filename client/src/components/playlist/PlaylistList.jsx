import PlaylistCard from "./PlaylistCard.jsx";

// The responsive grid of playlist cards.
function PlaylistList({ playlists, showCreated, onEdit, onDelete }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {playlists.map((playlist) => (
        <PlaylistCard
          key={playlist._id}
          playlist={playlist}
          showCreated={showCreated}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default PlaylistList;

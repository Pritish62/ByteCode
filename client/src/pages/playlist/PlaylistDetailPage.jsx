import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ListMusic,
  Pencil,
  SearchX,
  Trash2,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import AddProblemToPlaylist from "../../components/playlist/AddProblemToPlaylist.jsx";
import DeletePlaylistDialog from "../../components/playlist/DeletePlaylistDialog.jsx";
import EditPlaylistDialog from "../../components/playlist/EditPlaylistDialog.jsx";
import EmptyState from "../../components/playlist/EmptyState.jsx";
import PlaylistProblemList from "../../components/playlist/PlaylistProblemList.jsx";
import { Button } from "../../components/ui/button.jsx";
import { toPlaylistItem } from "../../features/playlist/items.js";
import { usePlaylist } from "../../features/playlist/usePlaylist.js";

function BackLink() {
  return (
    <Link
      to="/playlists"
      className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      Back to Playlists
    </Link>
  );
}

function PlaylistDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    playlist,
    status,
    loadError,
    reload,
    editPlaylist,
    removePlaylist,
    addItems,
    removeItem,
  } = usePlaylist(id);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const items = useMemo(
    () => playlist?.savedProblems.map(toPlaylistItem) ?? [],
    [playlist],
  );
  const itemIds = useMemo(() => new Set(items.map((item) => item.id)), [items]);

  const deleteAndLeave = async () => {
    await removePlaylist();
    navigate("/playlists", { replace: true });
  };

  if (status !== "ready") {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <BackLink />
        {status === "loading" && (
          <div className="space-y-4" aria-busy="true" aria-label="Loading playlist">
            <div className="h-32 animate-pulse rounded-2xl bg-muted" />
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          </div>
        )}
        {status === "not-found" && (
          <EmptyState
            Icon={SearchX}
            title="Playlist not found"
            text="It may have been deleted, or the link is wrong."
          />
        )}
        {status === "error" && (
          <EmptyState
            Icon={AlertCircle}
            title="Couldn't load this playlist"
            text={loadError}
            action={
              <Button variant="outline" size="lg" onClick={reload}>
                Try again
              </Button>
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <BackLink />

      <header className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm sm:flex-row sm:items-start sm:justify-between md:p-6">
        <div className="flex min-w-0 gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary dark:bg-emerald-400/10 dark:text-emerald-400">
            <ListMusic className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight break-words">
              {playlist.name}
            </h1>
            <p className="mt-1 text-sm break-words whitespace-pre-line text-muted-foreground">
              {playlist.description || "No description"}
            </p>
            <p className="mt-2 text-xs font-medium">
              {items.length} saved {items.length === 1 ? "problem" : "problems"}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" size="lg" onClick={() => setIsEditing(true)}>
            <Pencil data-icon="inline-start" />
            Edit Playlist
          </Button>
          <Button variant="destructive" size="lg" onClick={() => setIsConfirmingDelete(true)}>
            <Trash2 data-icon="inline-start" />
            Delete Playlist
          </Button>
        </div>
      </header>

      <PlaylistProblemList
        items={items}
        onAdd={() => setIsAdding(true)}
        onRemove={removeItem}
      />

      <AddProblemToPlaylist
        open={isAdding}
        addedIds={itemIds}
        onOpenChange={setIsAdding}
        onAdd={addItems}
      />
      <EditPlaylistDialog
        open={isEditing}
        playlist={playlist}
        onOpenChange={setIsEditing}
        onSubmit={editPlaylist}
      />
      <DeletePlaylistDialog
        open={isConfirmingDelete}
        playlist={playlist}
        onOpenChange={setIsConfirmingDelete}
        onConfirm={deleteAndLeave}
      />
    </div>
  );
}

export default PlaylistDetailPage;

import { useMemo, useState } from "react";
import { AlertCircle, ListMusic, Plus, Search, SearchX } from "lucide-react";

import { Button } from "../../components/ui/button.jsx";
import { Input } from "../../components/ui/input.jsx";
import {
  NativeSelect,
  NativeSelectOption,
} from "../../components/ui/native-select.jsx";
import CreatePlaylistDialog from "../../components/playlist/CreatePlaylistDialog.jsx";
import DeletePlaylistDialog from "../../components/playlist/DeletePlaylistDialog.jsx";
import EditPlaylistDialog from "../../components/playlist/EditPlaylistDialog.jsx";
import EmptyState from "../../components/playlist/EmptyState.jsx";
import PlaylistList from "../../components/playlist/PlaylistList.jsx";
import PlaylistStats from "../../components/playlist/PlaylistStats.jsx";
import { usePlaylists } from "../../features/playlist/usePlaylists.js";

// Dates are ISO 8601 strings, so string order is time order.
const SORT_OPTIONS = [
  {
    value: "created",
    label: "Recently created",
    compare: (a, b) => b.createdAt.localeCompare(a.createdAt),
  },
  {
    value: "updated",
    label: "Recently updated",
    compare: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  },
  {
    value: "name",
    label: "Name (A–Z)",
    compare: (a, b) => a.name.localeCompare(b.name),
  },
];

function PlaylistPage() {
  const {
    playlists,
    isLoading,
    loadError,
    reload,
    addPlaylist,
    editPlaylist,
    removePlaylist,
  } = usePlaylists();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("created");
  const [isCreating, setIsCreating] = useState(false);
  // The playlist stays set while its dialog closes, so the dialog text does not
  // change during the closing animation.
  const [editing, setEditing] = useState({ open: false, playlist: null });
  const [deletion, setDeletion] = useState({ open: false, playlist: null });

  const visiblePlaylists = useMemo(() => {
    const query = search.trim().toLowerCase();
    const { compare } = SORT_OPTIONS.find((option) => option.value === sort);

    return playlists
      .filter((playlist) => playlist.name.toLowerCase().includes(query))
      .sort(compare);
  }, [playlists, search, sort]);

  const openCreate = () => setIsCreating(true);

  const submitCreate = async (values) => {
    await addPlaylist(values);
    setSearch(""); // so that the new playlist is visible
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Loading playlists"
        >
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-2xl border border-border/60 bg-card/60"
            />
          ))}
        </div>
      );
    }

    if (loadError) {
      return (
        <EmptyState
          Icon={AlertCircle}
          title="Couldn't load your playlists"
          text={loadError}
          action={
            <Button variant="outline" size="lg" onClick={reload}>
              Try again
            </Button>
          }
        />
      );
    }

    if (playlists.length === 0) {
      return (
        <EmptyState
          Icon={ListMusic}
          title="No playlists yet"
          text="Create your first playlist to organize your favorite coding problems."
          action={
            <Button size="lg" className="h-9 px-4" onClick={openCreate}>
              <Plus data-icon="inline-start" />
              Create Your First Playlist
            </Button>
          }
        />
      );
    }

    return (
      <>
        <PlaylistStats playlists={playlists} />

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              className="h-9 bg-background pl-8"
              placeholder="Search playlists by name"
              aria-label="Search playlists by name"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <NativeSelect
            className="w-full sm:w-48 [&>select]:h-9 [&>select]:bg-background"
            aria-label="Sort playlists"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        {visiblePlaylists.length === 0 ? (
          <EmptyState
            Icon={SearchX}
            title="No matching playlists"
            text={`No playlist name contains “${search.trim()}”.`}
            action={
              <Button variant="outline" size="lg" onClick={() => setSearch("")}>
                Clear search
              </Button>
            }
          />
        ) : (
          <PlaylistList
            playlists={visiblePlaylists}
            showCreated={sort === "created"}
            onEdit={(target) => setEditing({ open: true, playlist: target })}
            onDelete={(target) => setDeletion({ open: true, playlist: target })}
          />
        )}
      </>
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Playlists</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize your coding journey, one playlist at a time.
          </p>
        </div>
        <Button
          className="h-10 gap-1.5 px-4 text-sm shadow-md shadow-primary/20"
          disabled={isLoading || Boolean(loadError)}
          onClick={openCreate}
        >
          <Plus />
          Create Playlist
        </Button>
      </header>

      {renderContent()}

      <CreatePlaylistDialog
        open={isCreating}
        onOpenChange={setIsCreating}
        onSubmit={submitCreate}
      />
      <EditPlaylistDialog
        open={editing.open}
        playlist={editing.playlist}
        onOpenChange={(open) => setEditing((current) => ({ ...current, open }))}
        onSubmit={(values) => editPlaylist(editing.playlist._id, values)}
      />
      <DeletePlaylistDialog
        open={deletion.open}
        playlist={deletion.playlist}
        onOpenChange={(open) => setDeletion((current) => ({ ...current, open }))}
        onConfirm={removePlaylist}
      />
    </div>
  );
}

export default PlaylistPage;

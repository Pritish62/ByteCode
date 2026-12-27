import { Bookmark, Clock, ListMusic } from "lucide-react";

function PlaylistStats({ playlists }) {
  // A problem that is in two playlists is counted once in each.
  const savedCount = playlists.reduce(
    (total, playlist) => total + playlist.savedProblems.length,
    0,
  );
  // updatedAt is an ISO 8601 string, so string order is time order.
  const latest = playlists.reduce(
    (newest, playlist) => (playlist.updatedAt > newest.updatedAt ? playlist : newest),
    playlists[0],
  );

  const stats = [
    { label: "Total playlists", value: playlists.length, Icon: ListMusic },
    { label: "Saved problems across playlists", value: savedCount, Icon: Bookmark },
    { label: "Recently updated playlist", value: latest?.name, Icon: Clock },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {stats.map(({ label, value, Icon }) => (
        <div
          key={label}
          className="min-w-0 rounded-xl border border-border/70 bg-card/70 px-4 py-3 last:col-span-2 lg:last:col-span-1"
        >
          <dt className="flex items-center gap-2 text-xs text-muted-foreground">
            <Icon className="size-3.5 shrink-0 text-primary dark:text-emerald-400" aria-hidden="true" />
            {label}
          </dt>
          <dd className="mt-1 truncate text-lg font-semibold tabular-nums" title={String(value)}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default PlaylistStats;

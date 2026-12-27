import { Menu } from "@base-ui/react/menu";
import { EllipsisVertical, ListMusic, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "../../lib/utils.js";
import { Button } from "../ui/button.jsx";

const dateFormat = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const menuItemClassName =
  "flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-xs outline-none select-none data-highlighted:bg-muted";

function PlaylistCard({ playlist, showCreated, onEdit, onDelete }) {
  const count = playlist.savedProblems.length;
  const date = showCreated ? playlist.createdAt : playlist.updatedAt;

  // The title link covers the whole card. The menu button sits above it,
  // because a button cannot be nested inside a link.
  return (
    <li className="group relative flex min-w-0 flex-col rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 has-[h2_a:focus-visible]:ring-2 has-[h2_a:focus-visible]:ring-ring">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:group-hover:bg-emerald-400/20">
          <ListMusic className="size-5" aria-hidden="true" />
        </span>

        <Menu.Root>
          <Menu.Trigger
            render={
              <Button
                variant="ghost"
                size="icon-lg"
                className="relative z-10 text-muted-foreground"
                aria-label={`Actions for ${playlist.name}`}
              />
            }
          >
            <EllipsisVertical />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner className="z-50" align="end" sideOffset={4}>
              <Menu.Popup className="min-w-40 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none">
                <Menu.Item className={menuItemClassName} onClick={() => onEdit(playlist)}>
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit Playlist
                </Menu.Item>
                <Menu.Item
                  className={cn(menuItemClassName, "text-destructive data-highlighted:bg-destructive/10")}
                  onClick={() => onDelete(playlist)}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Delete Playlist
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>

      <h2 className="mt-4 text-sm font-semibold break-words transition-colors group-hover:text-primary dark:group-hover:text-emerald-400">
        <Link
          to={`/playlists/${playlist._id}`}
          className="outline-none after:absolute after:inset-0 after:rounded-2xl"
        >
          {playlist.name}
        </Link>
      </h2>
      <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 break-words text-muted-foreground">
        {playlist.description || "No description"}
      </p>

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">
            {count} {count === 1 ? "Problem" : "Problems"}
          </span>
          <span>
            {showCreated ? "Created" : "Updated"} {dateFormat.format(new Date(date))}
          </span>
        </div>
      </div>
    </li>
  );
}

export default PlaylistCard;

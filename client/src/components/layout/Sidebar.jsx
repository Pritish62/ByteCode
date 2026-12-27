import { useState } from "react";
import {
  Bookmark,
  CirclePlus,
  ListMusic,
  ListTodo,
  Settings,
  UserRound,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navigationItems = [
  { label: "Problems", icon: ListTodo, path: "/problems" },
  { label: "My Collection", icon: Bookmark, path: "/collection" },
  { label: "Playlists", icon: ListMusic, path: "/playlists" },
  { label: "Create Problem", icon: CirclePlus, path: "/problems/create" },
  { label: "Profile", icon: UserRound },
  { label: "Settings", icon: Settings },
];

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const [activePlaceholder, setActivePlaceholder] = useState("");

  const closeOnMobile = () => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      onClose();
    }
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="absolute inset-0 z-20 bg-foreground/20 backdrop-blur-[2px] md:hidden"
          aria-label="Close sidebar"
          onClick={onClose}
        />
      )}

      <aside
        className={`absolute inset-y-0 left-0 z-30 shrink-0 overflow-hidden border-r border-sidebar-border/80 bg-sidebar/90 text-sidebar-foreground shadow-xl shadow-foreground/5 backdrop-blur-xl transition-[width,transform] duration-300 ease-in-out md:relative md:translate-x-0 ${
          isOpen
            ? "w-64 translate-x-0"
            : "w-0 -translate-x-full md:w-16"
        }`}
        aria-label="Main navigation"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-chart-2/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 top-10 size-48 rounded-full bg-primary/10 blur-3xl"
          aria-hidden="true"
        />

        <nav className="relative flex h-full w-64 flex-col gap-1 p-3">
          <p
            className={`mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-opacity ${
              isOpen ? "opacity-100" : "md:opacity-0"
            }`}
          >
            Workspace
          </p>

          {navigationItems.map(({ label, icon: Icon, path }) => {
            const isProblemLibraryActive =
              path === "/problems" &&
              (location.pathname === "/problems" ||
                (location.pathname.startsWith("/problems/") &&
                  location.pathname !== "/problems/create"));
            const isPlaylistDetail =
              path === "/playlists" && location.pathname.startsWith("/playlists/");
            const isActive = path
              ? isProblemLibraryActive || isPlaylistDetail || location.pathname === path
              : activePlaceholder === label;
            const className = `group relative flex h-10 items-center gap-3 overflow-hidden rounded-xl px-3 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring ${
              isActive
                ? "bg-gradient-to-r from-sidebar-primary to-primary/80 text-sidebar-primary-foreground shadow-md shadow-primary/15"
                : "text-sidebar-foreground hover:translate-x-0.5 hover:bg-sidebar-accent/80 hover:text-sidebar-accent-foreground"
            }`;
            const content = (
              <>
                {isActive && (
                  <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary-foreground/80" />
                )}
                <Icon
                  className={`size-4 shrink-0 transition-transform ${
                    isActive ? "scale-110" : "group-hover:scale-110"
                  }`}
                />
                <span
                  className={`whitespace-nowrap transition-opacity ${
                    isOpen ? "opacity-100" : "md:opacity-0"
                  }`}
                >
                  {label}
                </span>
              </>
            );

            if (path) {
              return (
                <Link
                  key={label}
                  to={path}
                  className={className}
                  title={isOpen ? undefined : label}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => {
                    setActivePlaceholder("");
                    closeOnMobile();
                  }}
                >
                  {content}
                </Link>
              );
            }

            return (
              <button
                key={label}
                type="button"
                className={className}
                title={isOpen ? undefined : label}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setActivePlaceholder(label)}
              >
                {content}
              </button>
            );
          })}

          <div className="mt-auto overflow-hidden rounded-2xl border border-sidebar-border/70 bg-background/40 p-3 backdrop-blur-sm">
            <div
              className={`transition-opacity ${
                isOpen ? "opacity-100" : "md:opacity-0"
              }`}
            >
              <p className="whitespace-nowrap text-xs font-medium">
                Keep building
              </p>
              <p className="mt-1 whitespace-nowrap text-[10px] text-muted-foreground">
                More navigation pages are coming next.
              </p>
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;

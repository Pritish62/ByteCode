import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Code2,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  Sun,
} from "lucide-react";

function Navbar({
  isDarkMode,
  isSidebarOpen,
  isSigningOut,
  onSignOut,
  onToggleSidebar,
  onToggleTheme,
  session,
}) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const user = session.user;
  const initial = user.name?.trim().charAt(0).toUpperCase() || "U";

  useEffect(() => {
    const closeProfileMenu = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeProfileMenu);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeProfileMenu);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const handleSignOut = async () => {
    setIsProfileOpen(false);
    await onSignOut();
  };

  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center justify-between border-b border-border/70 bg-background/80 px-4 shadow-[0_1px_20px_rgba(0,0,0,0.04)] backdrop-blur-xl md:px-6">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
        aria-hidden="true"
      />

      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="grid size-9 place-items-center rounded-xl border border-border/70 bg-background/70 text-muted-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={isSidebarOpen ? "Collapse sidebar" : "Open sidebar"}
          aria-expanded={isSidebarOpen}
          onClick={onToggleSidebar}
        >
          {isSidebarOpen ? <PanelLeftClose /> : <Menu />}
        </button>

        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-chart-2 text-primary-foreground shadow-md shadow-primary/20">
            <Code2 className="size-5" />
          </span>
          <div className="hidden sm:block">
            <p className="bg-gradient-to-r from-foreground to-foreground/65 bg-clip-text text-sm font-semibold leading-none text-transparent">
              ByteCode
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Problem workspace
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="group grid size-9 place-items-center rounded-xl border border-border/70 bg-background/70 text-muted-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          title={isDarkMode ? "Light mode" : "Dark mode"}
          onClick={onToggleTheme}
        >
          {isDarkMode ? (
            <Sun className="size-4 transition-transform group-hover:rotate-45" />
          ) : (
            <Moon className="size-4 transition-transform group-hover:-rotate-12" />
          )}
        </button>

        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            className="flex items-center gap-2 rounded-full border border-border/70 bg-background/70 p-1 pr-2 shadow-sm transition-all hover:border-primary/30 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-haspopup="menu"
            aria-expanded={isProfileOpen}
            onClick={() => setIsProfileOpen((isOpen) => !isOpen)}
          >
            {user.image ? (
              <img
                className="size-8 rounded-full object-cover ring-2 ring-primary/15"
                src={user.image}
                alt=""
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-primary to-chart-2 text-xs font-semibold text-primary-foreground">
                {initial}
              </span>
            )}
            <span className="hidden max-w-36 truncate text-xs font-medium sm:block">
              {user.name}
            </span>
            <ChevronDown
              className={`size-4 text-muted-foreground transition-transform ${
                isProfileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isProfileOpen && (
            <div
              className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-border/70 bg-popover/95 p-2 text-popover-foreground shadow-2xl shadow-foreground/10 backdrop-blur-xl"
              role="menu"
            >
              <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-br from-primary/10 via-chart-2/5 to-transparent" />
              <div className="relative border-b border-border/70 px-3 py-2.5">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                className="relative mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
                role="menuitem"
                disabled={isSigningOut}
                onClick={handleSignOut}
              >
                <LogOut className="size-4" />
                {isSigningOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;

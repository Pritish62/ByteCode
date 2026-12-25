import { useState } from "react";

import { authClient } from "../../lib/auth-client.js";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

function AppLayout({
  children,
  isDarkMode,
  onToggleTheme,
  session,
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window === "undefined"
      ? true
      : window.matchMedia("(min-width: 768px)").matches,
  );
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authError, setAuthError] = useState("");

  const toggleSidebar = () => {
    setIsSidebarOpen((isOpen) => !isOpen);
  };

  const signOut = async () => {
    setAuthError("");
    setIsSigningOut(true);

    try {
      const result = await authClient.signOut();
      if (result?.error) {
        setAuthError(result.error.message || "Sign-out failed.");
      }
    } catch {
      setAuthError("Unable to sign out.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-background">
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -right-32 -top-36 size-[28rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-48 left-1/4 size-[32rem] rounded-full bg-chart-2/10 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-br from-background/40 via-transparent to-primary/5" />
      </div>

      <Navbar
        isDarkMode={isDarkMode}
        isSidebarOpen={isSidebarOpen}
        isSigningOut={isSigningOut}
        session={session}
        onSignOut={signOut}
        onToggleSidebar={toggleSidebar}
        onToggleTheme={onToggleTheme}
      />

      <div className="relative z-10 flex min-h-0 flex-1">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="min-w-0 flex-1 overflow-auto p-4 md:p-6">
          {authError && (
            <div
              className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive shadow-sm backdrop-blur"
              role="alert"
            >
              {authError}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;

import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout.jsx";
import { Toaster } from "./components/ui/toast.jsx";
import { authClient } from "./lib/auth-client.js";
import CollectionPage from "./pages/collection/CollectionPage.jsx";
import DashboardPage from "./pages/dashboard.jsx";
import LoginPage from "./pages/login.jsx";
import PlaylistDetailPage from "./pages/playlist/PlaylistDetailPage.jsx";
import PlaylistPage from "./pages/playlist/PlaylistPage.jsx";
import CreateProblemPage from "./pages/problem/CreateProblemPage.jsx";
import ProblemDetailPage from "./pages/problem/ProblemDetailPage.jsx";
import ProblemsPage from "./pages/problems.jsx";

const getInitialDarkMode = () => {
  const savedTheme = localStorage.getItem("bytecode-theme");

  if (savedTheme) {
    return savedTheme === "dark";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

function App() {
  const { data: session, isPending, error } = authClient.useSession();
  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    document.documentElement.style.colorScheme = isDarkMode ? "dark" : "light";
    localStorage.setItem("bytecode-theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  if (isPending) {
    return (
      <main className="grid min-h-screen place-items-center bg-background">
        Loading session…
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-center text-destructive">
        Unable to load your session. Check that the API server is running.
      </main>
    );
  }

  if (!session) {
    return <LoginPage />;
  }

  return (
    <AppLayout
      isDarkMode={isDarkMode}
      session={session}
      onToggleTheme={() => setIsDarkMode((isDark) => !isDark)}
    >
      <Toaster />
      <Routes>
        <Route path="/" element={<Navigate to="/problems" replace />} />
        <Route path="/dashboard" element={<DashboardPage session={session} />} />
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/playlists" element={<PlaylistPage />} />
        <Route path="/playlists/:id" element={<PlaylistDetailPage />} />
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/create" element={<CreateProblemPage />} />
        <Route
          path="/problems/:id"
          element={<ProblemDetailPage session={session} />}
        />
        <Route path="*" element={<Navigate to="/problems" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default App;

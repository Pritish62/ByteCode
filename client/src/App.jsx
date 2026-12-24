import { authClient } from "./lib/auth-client.js";
import DashboardPage from "./pages/dashboard.jsx";
import LoginPage from "./pages/login.jsx";

function App() {
  const { data: session, isPending, error } = authClient.useSession();

  if (isPending) {
    return (
      <main className="grid min-h-screen place-items-center">
        Loading session…
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center px-6 text-center text-destructive">
        Unable to load your session. Check that the API server is running.
      </main>
    );
  }

  return session ? <DashboardPage session={session} /> : <LoginPage />;
}

export default App;

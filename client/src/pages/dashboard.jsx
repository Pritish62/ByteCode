import { useState } from "react";
import { LogOut } from "lucide-react";

import { Button } from "../components/ui/button.jsx";
import { authClient } from "../lib/auth-client.js";

function DashboardPage({ session }) {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const signOut = async () => {
    setError("");
    setIsSubmitting(true);

    try {
      const result = await authClient.signOut();
      if (result?.error) {
        setError(result.error.message || "Sign-out failed.");
      }
    } catch {
      setError("Unable to sign out.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center px-6">
      <section className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
        <h1 className="text-3xl font-semibold">ByteCode</h1>

        <div className="mt-6 space-y-5">
          {session.user.image && (
            <img
              className="mx-auto size-16 rounded-full"
              src={session.user.image}
              alt=""
              referrerPolicy="no-referrer"
            />
          )}

          <div>
            <p className="font-medium">{session.user.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {session.user.email}
            </p>
          </div>

          <Button
            className="w-full"
            variant="outline"
            size="lg"
            disabled={isSubmitting}
            onClick={signOut}
          >
            <LogOut />
            {isSubmitting ? "Signing out…" : "Sign out"}
          </Button>
        </div>

        {error && (
          <p className="mt-4 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

export default DashboardPage;

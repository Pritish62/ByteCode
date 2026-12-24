import { useState } from "react";
import { LogIn } from "lucide-react";

import { Button } from "../components/ui/button.jsx";
import { authClient } from "../lib/auth-client.js";

function LoginPage() {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const signInWithGoogle = async () => {
    setError("");
    setIsSubmitting(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
      });

      if (result?.error) {
        setError(result.error.message || "Google sign-in failed.");
        setIsSubmitting(false);
      }
    } catch {
      setError("Unable to start Google sign-in.");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center px-6">
      <section className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
        <h1 className="text-3xl font-semibold">ByteCode</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Sign in with Google to continue.
        </p>

        <Button
          className="mt-6 w-full"
          size="lg"
          disabled={isSubmitting}
          onClick={signInWithGoogle}
        >
          <LogIn />
          {isSubmitting ? "Redirecting…" : "Continue with Google"}
        </Button>

        {error && (
          <p className="mt-4 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

export default LoginPage;

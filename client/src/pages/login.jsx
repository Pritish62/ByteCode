import { useState } from "react";
import { Code2, LogIn } from "lucide-react";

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
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-6">
      <div
        className="pointer-events-none absolute -right-40 -top-40 size-[32rem] rounded-full bg-primary/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-48 -left-32 size-[34rem] rounded-full bg-chart-2/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-background/20 via-transparent to-primary/5"
        aria-hidden="true"
      />

      <section className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border/70 bg-card/85 p-8 text-center shadow-2xl shadow-primary/10 backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-chart-2 text-primary-foreground shadow-lg shadow-primary/20">
          <Code2 className="size-6" />
        </span>
        <h1 className="mt-5 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-3xl font-semibold text-transparent">
          ByteCode
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Sign in with Google to continue to your workspace.
        </p>

        <Button
          className="mt-7 w-full shadow-md shadow-primary/15"
          size="lg"
          disabled={isSubmitting}
          onClick={signInWithGoogle}
        >
          <LogIn />
          {isSubmitting ? "Redirecting…" : "Continue with Google"}
        </Button>

        {error && (
          <p
            className="mt-4 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

export default LoginPage;

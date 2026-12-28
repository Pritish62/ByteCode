import { Sparkles } from "lucide-react";

// Shown in place of the content while an AI request is running.
function GeneratingState({
  title = "Generating your problem…",
  hint = "This can take up to a minute.",
}) {
  return (
    <div
      className="flex min-h-72 flex-col items-center justify-center gap-4 text-center"
      role="status"
    >
      <span className="relative flex size-14 items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/15" />
        <span className="relative flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
          <Sparkles className="size-6 animate-pulse" />
        </span>
      </span>
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

export default GeneratingState;

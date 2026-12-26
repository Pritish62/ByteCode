import { Bookmark, BookmarkCheck, LoaderCircle } from "lucide-react";

import { Button } from "../../components/ui/button.jsx";

// Icon only until saved, unless showLabel is set. `saved` comes from useSavedProblems().
function SaveProblemButton({ problem, saved, showLabel = false }) {
  const isSaved = saved.isSaved(problem._id);
  const isSaving = saved.isSaving(problem._id);
  const Icon = isSaving ? LoaderCircle : isSaved ? BookmarkCheck : Bookmark;
  const label = isSaved ? "Saved" : isSaving ? "Saving…" : "Save";
  const showText = isSaved || showLabel;

  return (
    <Button
      type="button"
      variant="outline"
      className={`h-8 gap-1.5 bg-background ${showText ? "px-2.5" : "w-8 px-0"} ${
        isSaved
          ? "border-primary/40 text-primary disabled:opacity-100 dark:border-emerald-500/40 dark:text-emerald-400"
          : ""
      }`}
      disabled={isSaved || isSaving}
      aria-busy={isSaving}
      aria-label={isSaved ? undefined : `Save ${problem.title} to My Collection`}
      title={isSaved ? "In My Collection" : "Save to My Collection"}
      onClick={() => saved.save(problem)}
    >
      <Icon className={isSaving ? "animate-spin" : ""} aria-hidden="true" />
      {showText && label}
    </Button>
  );
}

export default SaveProblemButton;

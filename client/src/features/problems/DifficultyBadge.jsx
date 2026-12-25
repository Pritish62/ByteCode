const difficultyStyles = {
  Easy: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  Medium: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Hard: "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

function DifficultyBadge({ difficulty }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
        difficultyStyles[difficulty] ||
        "border-border bg-muted text-muted-foreground"
      }`}
    >
      {difficulty || "Unknown"}
    </span>
  );
}

export default DifficultyBadge;

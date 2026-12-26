import { Search, SlidersHorizontal, X } from "lucide-react";

const difficulties = ["All", "Easy", "Medium", "Hard"];

function ProblemFilters({
  difficulty,
  onDifficultyChange,
  onSearchChange,
  search,
}) {
  const hasFilters = search || difficulty !== "All";

  const clearFilters = () => {
    onSearchChange("");
    onDifficultyChange("All");
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/75 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search problems by title</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          className="h-10 w-full rounded-xl border border-input bg-background/75 pl-9 pr-3 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
          placeholder="Search problems by title…"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <label className="relative sm:w-56">
        <span className="sr-only">Filter by difficulty</span>
        <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <select
          className="h-10 w-full appearance-none rounded-xl border border-input bg-background/75 pl-9 pr-8 text-sm outline-none transition-all focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
          value={difficulty}
          onChange={(event) => onDifficultyChange(event.target.value)}
        >
          {difficulties.map((option) => (
            <option key={option} value={option}>
              {option === "All" ? "All difficulties" : option}
            </option>
          ))}
        </select>
      </label>

      {hasFilters && (
        <button
          type="button"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={clearFilters}
        >
          <X className="size-3.5" />
          Clear
        </button>
      )}
    </div>
  );
}

export default ProblemFilters;

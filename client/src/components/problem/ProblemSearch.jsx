import { Search } from "lucide-react";

// Search box for problem titles. Inside ProblemFilters it takes a whole row
// until the toolbar is wide.
function ProblemSearch({ value, onChange }) {
  return (
    <label className="relative min-w-0 flex-1 sm:basis-full @5xl:basis-0">
      <span className="sr-only">Search problems by title</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        className="h-10 w-full rounded-xl border border-input bg-background/75 pl-9 pr-3 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
        placeholder="Search problems by title…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export default ProblemSearch;

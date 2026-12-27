import { Hash, Layers, SlidersHorizontal, X } from "lucide-react";

const difficulties = ["All", "Easy", "Medium", "Hard"];

function FilterSelect({ label, Icon, className, value, onChange, children }) {
  return (
    <label className={`relative sm:flex-1 @5xl:flex-none ${className}`}>
      <span className="sr-only">{label}</span>
      <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <select
        className="h-10 w-full appearance-none rounded-xl border border-input bg-background/75 pl-9 pr-8 text-sm outline-none transition-all focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {children}
      </select>
    </label>
  );
}

const toOptions = (values) =>
  values.map((value) => (
    <option key={value} value={value}>
      {value}
    </option>
  ));

// Difficulty, tag and topic filters. The search box is passed in as `children`
// so that they share one toolbar. An empty tag or topic means "all".
function ProblemFilters({
  children,
  difficulty,
  tag,
  topic,
  tagOptions,
  topicOptions,
  onDifficultyChange,
  onTagChange,
  onTopicChange,
  canClear,
  onClear,
}) {
  return (
    // One row when the toolbar itself is wide enough. The sidebar makes the
    // screen width a poor guide, so @5xl measures the toolbar.
    <div className="@container flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/75 p-3 shadow-sm backdrop-blur sm:flex-row sm:flex-wrap sm:items-center">
      {children}

      <FilterSelect
        label="Filter by difficulty"
        Icon={SlidersHorizontal}
        className="sm:min-w-52 @5xl:w-52"
        value={difficulty}
        onChange={onDifficultyChange}
      >
        {difficulties.map((option) => (
          <option key={option} value={option}>
            {option === "All" ? "All difficulties" : option}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect label="Filter by tag" Icon={Hash} className="sm:min-w-44 @5xl:w-44" value={tag} onChange={onTagChange}>
        <option value="">All tags</option>
        {toOptions(tagOptions)}
      </FilterSelect>

      <FilterSelect label="Filter by topic" Icon={Layers} className="sm:min-w-44 @5xl:w-44" value={topic} onChange={onTopicChange}>
        <option value="">All topics</option>
        {toOptions(topicOptions)}
      </FilterSelect>

      {canClear && (
        <button
          type="button"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={onClear}
        >
          <X className="size-3.5" />
          Clear
        </button>
      )}
    </div>
  );
}

export default ProblemFilters;

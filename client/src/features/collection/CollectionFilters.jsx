import { Search } from "lucide-react";

import { Button } from "../../components/ui/button.jsx";
import { Input } from "../../components/ui/input.jsx";
import {
  NativeSelect,
  NativeSelectOption,
} from "../../components/ui/native-select.jsx";
import { DIFFICULTIES, PRACTICE_STATUSES } from "./entries.js";

const selectClassName = "[&>select]:h-9 [&>select]:w-full [&>select]:bg-background";

function CollectionFilters({ filters, isFiltered, onChange, onClear }) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          className="h-9 bg-background pl-8"
          placeholder="Search by title"
          aria-label="Search by title"
          value={filters.search}
          onChange={(event) => onChange("search", event.target.value)}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 md:flex">
        <NativeSelect
          className={selectClassName}
          aria-label="Status"
          value={filters.status}
          onChange={(event) => onChange("status", event.target.value)}
        >
          <NativeSelectOption value="all">Any status</NativeSelectOption>
          {PRACTICE_STATUSES.map(({ value, label }) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>

        <NativeSelect
          className={selectClassName}
          aria-label="Source"
          value={filters.source}
          onChange={(event) => onChange("source", event.target.value)}
        >
          <NativeSelectOption value="all">Any source</NativeSelectOption>
          <NativeSelectOption value="platform">ByteCode</NativeSelectOption>
          <NativeSelectOption value="external">External</NativeSelectOption>
        </NativeSelect>

        <NativeSelect
          className={selectClassName}
          aria-label="Difficulty"
          value={filters.difficulty}
          onChange={(event) => onChange("difficulty", event.target.value)}
        >
          <NativeSelectOption value="all">Any level</NativeSelectOption>
          {DIFFICULTIES.map((difficulty) => (
            <NativeSelectOption key={difficulty} value={difficulty}>
              {difficulty}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      {isFiltered && (
        <Button type="button" variant="ghost" className="h-9 px-3" onClick={onClear}>
          Clear
        </Button>
      )}
    </div>
  );
}

export default CollectionFilters;

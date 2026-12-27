import { X } from "lucide-react";

import { addTags } from "../../features/problems/tags.js";

// Enter or comma adds a tag; Backspace in an empty field removes the last one.
// The parent owns the unfinished text (draft) so it is never lost on submit.
function TagInput({ id, label, placeholder, tags, draft, onTagsChange, onDraftChange }) {
  const commit = (text) => {
    onTagsChange(addTags(tags, text));
    onDraftChange("");
  };

  const handleKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      commit(draft);
    } else if (event.key === "Backspace" && !draft && tags.length > 0) {
      onTagsChange(tags.slice(0, -1));
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium" htmlFor={id}>
        {label}
      </label>
      <div className="flex min-h-9 flex-wrap items-center gap-1 rounded-md border border-input bg-background px-1.5 py-1 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30 dark:bg-input/30">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex max-w-full items-center gap-1 rounded-sm bg-muted py-0.5 pr-1 pl-2 text-xs"
          >
            <span className="truncate">{tag}</span>
            <button
              type="button"
              className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`Remove ${tag}`}
              onClick={() => onTagsChange(tags.filter((item) => item !== tag))}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          className="h-6 min-w-24 flex-1 bg-transparent px-1 text-xs outline-none placeholder:text-muted-foreground"
          placeholder={tags.length ? "" : placeholder}
          value={draft}
          onChange={(event) => {
            const text = event.target.value;
            if (text.includes(",")) commit(text);
            else onDraftChange(text);
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => draft.trim() && commit(draft)}
        />
      </div>
    </div>
  );
}

export default TagInput;

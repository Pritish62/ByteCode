import { useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { Button } from "../../components/ui/button.jsx";
import { Textarea } from "../../components/ui/textarea.jsx";
import { getErrorMessage } from "./errors.js";

function NotesEditor({ notes, title, onSave }) {
  const [draft, setDraft] = useState(null); // null while not editing
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [hasClosed, setHasClosed] = useState(false); // returns focus after editing

  const open = () => {
    setDraft(notes);
    setError("");
  };

  const close = () => {
    setDraft(null);
    setHasClosed(true);
  };

  const save = async () => {
    if (isSaving) return;
    if (draft === notes) {
      close();
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      await onSave(draft);
      close();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Couldn't save your notes."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      close();
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      save();
    }
  };

  if (draft === null) {
    return notes ? (
      <div className="flex items-start gap-2">
        <p className="line-clamp-4 min-w-0 border-l-2 border-primary/40 pl-2.5 text-xs leading-5 whitespace-pre-line">
          {notes}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground"
          aria-label={`Edit notes for ${title}`}
          title="Edit notes"
          autoFocus={hasClosed}
          onClick={open}
        >
          <Pencil />
        </Button>
      </div>
    ) : (
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-sm text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        aria-label={`Add note for ${title}`}
        autoFocus={hasClosed}
        onClick={open}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        Add note
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <Textarea
        className="min-h-20 resize-y bg-background text-xs/5 md:text-xs/5"
        aria-label={`Notes for ${title}`}
        placeholder="Approach, mistakes, things to remember."
        autoFocus
        onFocus={(event) => {
          const end = event.target.value.length;
          event.target.setSelectionRange(end, end);
        }}
        readOnly={isSaving}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
      <div className="flex items-center gap-2">
        <Button type="button" size="lg" disabled={isSaving} onClick={save}>
          {isSaving ? "Saving…" : "Save note"}
        </Button>
        <Button type="button" variant="ghost" size="lg" disabled={isSaving} onClick={close}>
          Cancel
        </Button>
        <span className="text-[11px] text-muted-foreground">Ctrl+Enter to save</span>
      </div>
    </div>
  );
}

export default NotesEditor;

import { Trash2 } from "lucide-react";

function DeleteProblemDialog({ open, title, isDeleting, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-foreground/25 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-problem-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-border/70 bg-popover p-6 text-popover-foreground shadow-2xl">
        <span className="grid size-11 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <Trash2 className="size-5" />
        </span>
        <h2 id="delete-problem-title" className="mt-4 text-lg font-semibold">
          Delete this problem?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This permanently removes “{title}”. This action cannot be
          undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-xl border px-4 text-xs font-medium hover:bg-muted"
            disabled={isDeleting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-destructive px-4 text-xs font-semibold text-white disabled:opacity-60"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            <Trash2 className="size-3.5" />
            {isDeleting ? "Deleting…" : "Delete permanently"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteProblemDialog;

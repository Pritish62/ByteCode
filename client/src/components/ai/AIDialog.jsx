import { Sparkles } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog.jsx";

// A dialog with the AI heading above its content. `finalFocus` is a ref to the
// button that opened it, which gets the focus back when the dialog closes.
function AIDialog({ open, onOpenChange, finalFocus, title, description, children }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[calc(100vh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-xl"
        finalFocus={finalFocus}
      >
        <div className="border-b border-border px-5 py-4 pr-12">
          <DialogTitle className="flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            {title}
          </DialogTitle>
          <DialogDescription className="mt-1">{description}</DialogDescription>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export default AIDialog;

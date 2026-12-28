import { LoaderCircle, Sparkles } from "lucide-react";

import { Button } from "../ui/button.jsx";

// The button that opens an AI dialog. It shows a spinner while a request is
// running, so the request can be followed after the dialog is closed.
function AITriggerButton({ ref, label, isBusy, onClick }) {
  return (
    <Button
      ref={ref}
      type="button"
      variant="outline"
      className="h-9 gap-1.5 px-3"
      onClick={onClick}
    >
      {isBusy ? (
        <LoaderCircle className="animate-spin" data-icon="inline-start" aria-hidden="true" />
      ) : (
        <Sparkles className="text-primary" data-icon="inline-start" aria-hidden="true" />
      )}
      {label}
    </Button>
  );
}

export default AITriggerButton;

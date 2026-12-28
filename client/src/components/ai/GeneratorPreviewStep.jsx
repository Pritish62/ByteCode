import { ArrowLeft, RefreshCw, Timer } from "lucide-react";

import { cooldownLabel } from "../../features/ai/useRateLimitCooldown.js";
import { Button } from "../ui/button.jsx";
import AIActionButton from "./AIActionButton.jsx";
import AIDialogFooter from "./AIDialogFooter.jsx";
import DraftPreview from "./DraftPreview.jsx";
import GeneratingState from "./GeneratingState.jsx";

// The second step: the draft, which the user can use, regenerate or go back from.
// While `cooldownSeconds` counts down after a rate limit, Regenerate waits.
function GeneratorPreviewStep({
  draft,
  isGenerating,
  cooldownSeconds,
  error,
  headingRef,
  actionRef,
  onRegenerate,
  onEditDetails,
  onUseDraft,
}) {
  return (
    <>
      <div className="px-5 py-4">
        {isGenerating ? (
          <GeneratingState />
        ) : (
          <DraftPreview draft={draft} headingRef={headingRef} />
        )}
      </div>

      <AIDialogFooter error={error}>
        <Button
          type="button"
          variant="ghost"
          className="mr-auto h-9 px-3"
          disabled={isGenerating}
          onClick={onEditDetails}
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Edit details
        </Button>
        <AIActionButton
          ref={actionRef}
          type="button"
          variant="outline"
          className="h-9 px-3"
          Icon={cooldownSeconds > 0 ? Timer : RefreshCw}
          isBusy={isGenerating}
          busyLabel="Generating…"
          disabled={cooldownSeconds > 0}
          onClick={onRegenerate}
        >
          {cooldownSeconds > 0 ? cooldownLabel(cooldownSeconds) : "Regenerate"}
        </AIActionButton>
        <Button type="button" className="h-9 px-4" disabled={isGenerating} onClick={onUseDraft}>
          Use This Draft
        </Button>
      </AIDialogFooter>
    </>
  );
}

export default GeneratorPreviewStep;

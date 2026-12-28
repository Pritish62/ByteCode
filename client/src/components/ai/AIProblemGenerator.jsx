import { useEffect, useRef, useState } from "react";

import { useProblemGenerator } from "../../features/ai/useProblemGenerator.js";
import AIDialog from "./AIDialog.jsx";
import AITriggerButton from "./AITriggerButton.jsx";
import GeneratorInputStep from "./GeneratorInputStep.jsx";
import GeneratorPreviewStep from "./GeneratorPreviewStep.jsx";

// The "AI Generate" button and its dialog. The chosen draft goes to
// `onGenerated`, so this component doesn't need to know how the form works.
const AIProblemGenerator = ({ onGenerated }) => {
  // This state lives here, outside the dialog popup, so closing the dialog keeps
  // the inputs and the draft, and a request that is still running finishes.
  const {
    input,
    updateInput,
    step,
    draft,
    isGenerating,
    error,
    canGenerate,
    cooldownSeconds,
    generate,
    editDetails,
    markUsed,
    discardUsedDraft,
  } = useProblemGenerator();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const titleRef = useRef(null);
  // Generate Problem or Regenerate. Only one of them is shown at a time.
  const actionRef = useRef(null);
  const headingRef = useRef(null);

  // The button that started the request is gone, so focus moves to the draft.
  useEffect(() => {
    headingRef.current?.focus();
  }, [draft]);

  // After "Edit details". When the dialog opens, it focuses the title itself.
  useEffect(() => {
    if (step === "form") titleRef.current?.focus();
  }, [step]);

  const openDialog = () => {
    discardUsedDraft();
    setOpen(true);
  };

  // The fields or the draft are replaced by the loading state, so focus waits on
  // the button, where a failure is also reported.
  const handleGenerate = () => generate(() => actionRef.current?.focus());

  const handleUseDraft = () => {
    onGenerated(draft);
    markUsed();
    setOpen(false);
  };

  return (
    <>
      <AITriggerButton
        ref={triggerRef}
        label="AI Generate"
        isBusy={isGenerating}
        onClick={openDialog}
      />

      {/* The trigger is a plain button, so the dialog is told where focus goes
          back to when it closes. */}
      <AIDialog
        open={open}
        onOpenChange={setOpen}
        finalFocus={triggerRef}
        title="Generate a problem with AI"
        description="Describe your idea, then review the draft before it fills the form."
      >
        {step === "form" ? (
          <GeneratorInputStep
            input={input}
            canGenerate={canGenerate}
            isGenerating={isGenerating}
            cooldownSeconds={cooldownSeconds}
            error={error}
            titleRef={titleRef}
            actionRef={actionRef}
            onChange={updateInput}
            onGenerate={handleGenerate}
          />
        ) : (
          <GeneratorPreviewStep
            draft={draft}
            isGenerating={isGenerating}
            cooldownSeconds={cooldownSeconds}
            error={error}
            headingRef={headingRef}
            actionRef={actionRef}
            onRegenerate={handleGenerate}
            onEditDetails={editDetails}
            onUseDraft={handleUseDraft}
          />
        )}
      </AIDialog>
    </>
  );
};

export default AIProblemGenerator;

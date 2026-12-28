import { Sparkles } from "lucide-react";

import { Button } from "../ui/button.jsx";
import { DialogClose } from "../ui/dialog.jsx";
import AIActionButton from "./AIActionButton.jsx";
import AIDialogFooter from "./AIDialogFooter.jsx";
import GeneratingState from "./GeneratingState.jsx";
import GeneratorInputFields from "./GeneratorInputFields.jsx";

// The first step: the inputs, with the Cancel and Generate Problem buttons.
function GeneratorInputStep({
  input,
  canGenerate,
  isGenerating,
  error,
  titleRef,
  actionRef,
  onChange,
  onGenerate,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onGenerate();
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="px-5 py-4">
        {isGenerating ? (
          <GeneratingState />
        ) : (
          <GeneratorInputFields input={input} onChange={onChange} titleRef={titleRef} />
        )}
      </div>

      <AIDialogFooter error={error}>
        <DialogClose render={<Button type="button" variant="ghost" className="h-9 px-3" />}>
          Cancel
        </DialogClose>
        <AIActionButton
          ref={actionRef}
          type="submit"
          className="h-9 px-4"
          Icon={Sparkles}
          isBusy={isGenerating}
          busyLabel="Generating…"
          disabled={!canGenerate}
        >
          Generate Problem
        </AIActionButton>
      </AIDialogFooter>
    </form>
  );
}

export default GeneratorInputStep;

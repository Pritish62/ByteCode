import { useRef, useState } from "react";

import { generateProblem } from "../../services/ai.api.js";
import { getErrorMessage } from "./errors.js";
import { EMPTY_INPUT, hasIdea, toRequest } from "./generatorInput.js";
import { isGeneratedDraft } from "./responses.js";
import { useRateLimitCooldown } from "./useRateLimitCooldown.js";

const FALLBACK_ERROR = "Couldn't generate the problem. Please try again.";
// The same words as the server's errors for these cases.
const EMPTY_DRAFT_ERROR = "The AI returned no problem. Please try again.";
const INVALID_DRAFT_ERROR = "The AI returned an invalid problem. Please try again.";

// The state of the AI problem generator: the inputs, the draft and the request.
// Call it in a component that stays mounted while the dialog is closed, so that
// the inputs and the draft are kept and a running request finishes.
export function useProblemGenerator() {
  const [input, setInput] = useState(EMPTY_INPUT);
  const [step, setStep] = useState("form"); // "form" or "preview"
  const [draft, setDraft] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [isUsed, setIsUsed] = useState(false);
  // Set at once, unlike state, so two clicks in the same moment can't both
  // start a request.
  const inFlight = useRef(false);
  const cooldown = useRateLimitCooldown();

  const canGenerate = hasIdea(input);

  const updateInput = (field, value) => {
    setInput((current) => ({ ...current, [field]: value }));
  };

  // `onStart` runs only when a request is really going to be made.
  const generate = async (onStart) => {
    if (inFlight.current || !canGenerate || cooldown.secondsLeft > 0) return;

    inFlight.current = true;
    onStart?.();
    setIsGenerating(true);
    setError("");

    try {
      const response = await generateProblem(toRequest(input));
      const generated = response?.data?.draft;

      if (!generated) {
        setError(EMPTY_DRAFT_ERROR);
      } else if (!isGeneratedDraft(generated)) {
        setError(INVALID_DRAFT_ERROR);
      } else {
        setDraft(generated);
        setStep("preview");
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, FALLBACK_ERROR));
      cooldown.startIfRateLimited(requestError);
    } finally {
      inFlight.current = false;
      setIsGenerating(false);
    }
  };

  const editDetails = () => {
    setStep("form");
    setError("");
  };

  // Call this when the draft has been handed over.
  const markUsed = () => setIsUsed(true);

  // A draft that was used is not offered again, so this goes back to the inputs.
  const discardUsedDraft = () => {
    if (!isUsed) return;

    setStep("form");
    setDraft(null);
    setIsUsed(false);
  };

  return {
    input,
    updateInput,
    step,
    draft,
    isGenerating,
    error,
    canGenerate,
    // Seconds until Generate and Regenerate work again after a rate limit.
    cooldownSeconds: cooldown.secondsLeft,
    generate,
    editDetails,
    markUsed,
    discardUsedDraft,
  };
}

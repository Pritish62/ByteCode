import {
  DESCRIPTION_LIMIT,
  DIFFICULTY_OPTIONS,
  TITLE_LIMIT,
} from "../../features/ai/generatorInput.js";
import { Input } from "../ui/input.jsx";
import { NativeSelect, NativeSelectOption } from "../ui/native-select.jsx";
import { Textarea } from "../ui/textarea.jsx";

// The title, rough description and difficulty preference. `input` holds their
// values and `onChange(field, value)` updates one.
function GeneratorInputFields({ input, onChange, titleRef }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium" htmlFor="ai-problem-title">
          Problem title{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <Input
          ref={titleRef}
          id="ai-problem-title"
          className="h-9 bg-background"
          maxLength={TITLE_LIMIT}
          placeholder="Two Sum"
          autoComplete="off"
          aria-describedby="ai-problem-hint"
          value={input.title}
          onChange={(event) => onChange("title", event.target.value)}
        />
      </div>

      <div>
        <label
          className="mb-1.5 block text-xs font-medium"
          htmlFor="ai-problem-description"
        >
          Rough description
        </label>
        <Textarea
          id="ai-problem-description"
          className="min-h-28 resize-y bg-background"
          maxLength={DESCRIPTION_LIMIT}
          placeholder="Find two numbers in an array that add up to a target and return their indices."
          aria-describedby="ai-problem-hint"
          value={input.roughDescription}
          onChange={(event) => onChange("roughDescription", event.target.value)}
        />
        <div className="mt-1 flex justify-between gap-3 text-[11px] leading-4 text-muted-foreground">
          <p id="ai-problem-hint">Add a title, a rough description, or both.</p>
          <span className="shrink-0 tabular-nums">
            {input.roughDescription.length}/{DESCRIPTION_LIMIT}
          </span>
        </div>
      </div>

      <div>
        <label
          className="mb-1.5 block text-xs font-medium"
          htmlFor="ai-problem-difficulty"
        >
          Difficulty preference
        </label>
        <NativeSelect
          id="ai-problem-difficulty"
          className="w-full sm:w-56 [&>select]:h-9 [&>select]:w-full [&>select]:bg-background"
          value={input.difficultyPreference}
          onChange={(event) => onChange("difficultyPreference", event.target.value)}
        >
          {DIFFICULTY_OPTIONS.map(({ value, label }) => (
            <NativeSelectOption key={label} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
    </div>
  );
}

export default GeneratorInputFields;

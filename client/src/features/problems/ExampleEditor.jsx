import { X } from "lucide-react";

import { Button } from "../../components/ui/button.jsx";
import { Textarea } from "../../components/ui/textarea.jsx";

function Cell({ id, label, ...props }) {
  return (
    <div className="min-w-0">
      <label className="block px-3 pt-2 text-[11px] text-muted-foreground" htmlFor={id}>
        {label}
      </label>
      <Textarea
        id={id}
        className="min-h-12 rounded-none border-0 bg-transparent px-3 pt-1 pb-2.5 text-xs/5 focus-visible:ring-inset md:text-xs/5 dark:bg-transparent"
        {...props}
      />
    </div>
  );
}

function ExampleEditor({ number, example, error, onChange, onRemove }) {
  const prefix = `example-${example.id}`;

  return (
    <div>
      <div
        className={`overflow-hidden rounded-md border bg-card ${
          error ? "border-destructive" : "border-border"
        }`}
      >
        <div className="flex h-8 items-center justify-between border-b border-border bg-muted/50 pr-1 pl-3">
          <span className="text-xs font-medium">Example {number}</span>
          {onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove example ${number}`}
              onClick={onRemove}
            >
              <X />
            </Button>
          )}
        </div>

        <div className="grid divide-y divide-border @lg:grid-cols-2 @lg:divide-x @lg:divide-y-0">
          <Cell
            id={`${prefix}-input`}
            label="Input"
            placeholder="nums = [2,7,11,15], target = 9"
            value={example.input}
            onChange={(event) => onChange("input", event.target.value)}
          />
          <Cell
            id={`${prefix}-output`}
            label="Output"
            placeholder="[0,1]"
            value={example.expectedOutput}
            onChange={(event) => onChange("expectedOutput", event.target.value)}
          />
        </div>

        <div className="border-t border-border">
          <Cell
            id={`${prefix}-explanation`}
            label="Explanation (optional)"
            placeholder="nums[0] + nums[1] == 9"
            value={example.explanation}
            onChange={(event) => onChange("explanation", event.target.value)}
          />
        </div>
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default ExampleEditor;

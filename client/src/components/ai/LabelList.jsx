import { Hash } from "lucide-react";

export const sectionLabelClassName =
  "mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";

// A heading with a row of chips, such as the topics or tags of a draft. `tone`
// sets the colors of the chips.
function LabelList({ label, items, emptyLabel, tone }) {
  return (
    <div>
      <p className={sectionLabelClassName}>{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.length > 0 ? (
          items.map((item, index) => (
            <span
              key={`${index}-${item}`}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] ${tone}`}
            >
              <Hash className="size-2.5" aria-hidden="true" />
              {item}
            </span>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">{emptyLabel}</span>
        )}
      </div>
    </div>
  );
}

export default LabelList;

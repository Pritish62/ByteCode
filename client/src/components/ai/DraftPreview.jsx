import DifficultyBadge from "../problem/DifficultyBadge.jsx";
import LabelList, { sectionLabelClassName } from "./LabelList.jsx";

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-base font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

// A summary of a generated draft. `headingRef` goes to the title, so that it can
// be focused.
function DraftPreview({ draft, headingRef }) {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="min-w-0 text-base font-semibold leading-6 outline-none"
        >
          {draft.title}
        </h3>
        <DifficultyBadge difficulty={draft.difficulty} />
      </div>

      <div>
        <p className={sectionLabelClassName}>Description</p>
        <p className="whitespace-pre-wrap text-sm/6 text-muted-foreground">
          {draft.description}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <LabelList
          label="Topics"
          items={draft.topics}
          emptyLabel="No topics"
          tone="border-border bg-muted/60 text-muted-foreground"
        />
        <LabelList
          label="Tags"
          items={draft.tags}
          emptyLabel="No tags"
          tone="border-primary/15 bg-primary/5 text-primary"
        />
      </div>

      <dl className="grid grid-cols-2 gap-2">
        <Stat label="Constraints" value={draft.constraints.length} />
        <Stat label="Sample test cases" value={draft.sampleTestCases.length} />
      </dl>
    </div>
  );
}

export default DraftPreview;

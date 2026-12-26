import { useState } from "react";
import {
  Circle,
  CircleCheck,
  CircleDashed,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";

import {
  NativeSelect,
  NativeSelectOption,
} from "../../components/ui/native-select.jsx";
import { PRACTICE_STATUSES } from "./entries.js";

const STATUS_STYLES = {
  todo: { Icon: Circle, className: "text-muted-foreground" },
  attempted: { Icon: CircleDashed, className: "text-amber-600 dark:text-amber-400" },
  solved: { Icon: CircleCheck, className: "text-emerald-600 dark:text-emerald-400" },
  revision: { Icon: RotateCcw, className: "text-sky-600 dark:text-sky-400" },
};

function StatusSelect({ value, label, onChange }) {
  const [isSaving, setIsSaving] = useState(false);
  const status = STATUS_STYLES[value] ?? STATUS_STYLES.todo;
  const Icon = isSaving ? LoaderCircle : status.Icon;

  // Extra changes are ignored while saving. Disabling would drop keyboard focus.
  const handleChange = async (event) => {
    if (isSaving) return;

    setIsSaving(true);
    await onChange(event.target.value);
    setIsSaving(false);
  };

  return (
    <div className={`relative ${status.className}`}>
      <Icon
        className={`pointer-events-none absolute top-1/2 left-2 z-10 size-3.5 -translate-y-1/2 ${
          isSaving ? "animate-spin" : ""
        }`}
        aria-hidden="true"
      />
      <NativeSelect
        className="[&>select]:h-7 [&>select]:pl-7 [&>select]:font-medium"
        aria-label={label}
        aria-busy={isSaving}
        value={value}
        onChange={handleChange}
      >
        {PRACTICE_STATUSES.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

export default StatusSelect;

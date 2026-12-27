import { Circle, CircleCheck, CircleDashed, RotateCcw } from "lucide-react";

import { PRACTICE_STATUSES } from "../../features/collection/entries.js";

const STATUS_STYLES = {
  todo: { Icon: Circle, className: "text-muted-foreground" },
  attempted: { Icon: CircleDashed, className: "text-amber-600 dark:text-amber-400" },
  solved: { Icon: CircleCheck, className: "text-emerald-600 dark:text-emerald-400" },
  revision: { Icon: RotateCcw, className: "text-sky-600 dark:text-sky-400" },
};

// The user's progress on an entry, shown as text. My Collection is where it changes.
function PracticeStatus({ status }) {
  const practice =
    PRACTICE_STATUSES.find((option) => option.value === status) ?? PRACTICE_STATUSES[0];
  const { Icon, className } = STATUS_STYLES[practice.value];

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${className}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      {practice.label}
    </span>
  );
}

export default PracticeStatus;

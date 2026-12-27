// A dashed panel with an icon, a short explanation and an optional action.
function EmptyState({ Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-emerald-400/10 dark:text-emerald-400">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-sm font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-xs leading-5 break-words text-muted-foreground">
        {text}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;

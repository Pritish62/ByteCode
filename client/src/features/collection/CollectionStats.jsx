function CollectionStats({ rows }) {
  const count = (status) => rows.filter((row) => row.status === status).length;
  const platform = rows.filter((row) => row.sourceType === "platform").length;
  const solved = count("solved");

  const stats = [
    {
      label: "Total saved",
      value: rows.length,
      hint: `${platform} ByteCode · ${rows.length - platform} external`,
    },
    {
      label: "Solved",
      value: solved,
      hint: `${rows.length ? Math.round((solved / rows.length) * 100) : 0}% of saved`,
      tone: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Attempted",
      value: count("attempted"),
      hint: "Tried, not solved yet",
      tone: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Revision",
      value: count("revision"),
      hint: "Marked to revisit",
      tone: "text-sky-600 dark:text-sky-400",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
      {stats.map(({ label, value, hint, tone = "" }) => (
        <div key={label} className="bg-card px-4 py-3">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className={`mt-1.5 text-2xl font-semibold tabular-nums ${tone}`}>
            {value}
          </dd>
          <dd className="mt-0.5 text-[11px] text-muted-foreground">{hint}</dd>
        </div>
      ))}
    </dl>
  );
}

export default CollectionStats;

function SourceBadge({ sourceType }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
      {sourceType === "platform" ? "Platform" : "External"}
    </span>
  );
}

export default SourceBadge;

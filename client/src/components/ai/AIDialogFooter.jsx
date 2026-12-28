// The buttons of an AI dialog, with the last error above them. It is sticky, so
// both stay in view below long content.
function AIDialogFooter({ error, children }) {
  return (
    <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-border bg-popover px-5 py-3">
      {error && (
        <p className="w-full text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
      {children}
    </div>
  );
}

export default AIDialogFooter;

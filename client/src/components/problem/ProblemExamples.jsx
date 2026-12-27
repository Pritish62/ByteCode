// The sample test cases of a problem.
function ProblemExamples({ examples }) {
  return (
    <section className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur">
      <h2 className="text-sm font-semibold">Examples</h2>
      {examples?.length ? (
        <div className="mt-4 space-y-4">
          {examples.map((testCase, index) => (
            <div
              key={testCase._id || `${testCase.input}-${index}`}
              className="rounded-xl border border-border/70 bg-muted/30 p-4"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Example {index + 1}
              </p>
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs leading-6">
                Input: {testCase.input}{"\n"}
                Expected output: {testCase.expectedOutput}
              </pre>
              {testCase.explanation && (
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  {testCase.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-xs text-muted-foreground">
          No examples provided.
        </p>
      )}
    </section>
  );
}

export default ProblemExamples;

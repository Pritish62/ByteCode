// Search, tag and topic filtering for the problem list. Matching ignores case.
// (Difficulty is filtered by the API.)

const lower = (value) => value.toLowerCase();

// The distinct values of `field` ("tags" or "topics") across the problems. The
// selected value stays listed even when no loaded problem has it any more.
export const collectLabels = (problems, field, selected) => {
  const labels = new Map();
  const values = [selected, ...problems.flatMap((problem) => problem[field] ?? [])];

  for (const value of values) {
    if (value && !labels.has(lower(value))) labels.set(lower(value), value);
  }

  return [...labels.values()].sort((a, b) => a.localeCompare(b));
};

const hasLabel = (values, selected) =>
  !selected || (values ?? []).some((value) => lower(value) === lower(selected));

export const filterProblems = (problems, { search, tag, topic }) => {
  const query = lower(search.trim());

  return problems.filter(
    (problem) =>
      (!query || problem.title?.toLowerCase().includes(query)) &&
      hasLabel(problem.tags, tag) &&
      hasLabel(problem.topics, topic),
  );
};

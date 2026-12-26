export const PRACTICE_STATUSES = [
  { value: "todo", label: "To do" },
  { value: "attempted", label: "Attempted" },
  { value: "solved", label: "Solved" },
  { value: "revision", label: "Revision" },
];

export const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export const EMPTY_FILTERS = {
  search: "",
  status: "all",
  source: "all",
  difficulty: "all",
};

// Platform entries read their details from the populated problem. The API returns
// problemId as null when that problem was deleted or is no longer visible.
export const toRow = (entry) => {
  const isPlatform = entry.sourceType === "platform";
  const details = isPlatform ? entry.problemId : entry;

  return {
    id: entry._id,
    sourceType: entry.sourceType,
    sourceName: isPlatform ? "ByteCode" : entry.sourceName || "External",
    status: entry.practiceStatus,
    notes: entry.notes,
    savedAt: entry.createdAt,
    isAvailable: Boolean(details),
    title: details?.title ?? "",
    difficulty: details?.difficulty,
    labels: [...new Set([...(details?.tags ?? []), ...(details?.topics ?? [])])],
    description: isPlatform ? "" : entry.description,
    problemPath: isPlatform && details ? `/problems/${details._id}` : "",
    sourceUrl: isPlatform ? "" : entry.sourceUrl,
  };
};

export const filterRows = (rows, { search, status, source, difficulty }) => {
  const query = search.trim().toLowerCase();

  return rows.filter(
    (row) =>
      (status === "all" || row.status === status) &&
      (source === "all" || row.sourceType === source) &&
      (difficulty === "all" || row.difficulty === difficulty) &&
      (!query || row.title.toLowerCase().includes(query)),
  );
};

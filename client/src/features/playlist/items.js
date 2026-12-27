import { toRow } from "../collection/entries.js";

// Gives platform and external entries one shape. `id` is always the
// SavedProblem ID, which is what a playlist stores. A platform entry reads its
// details from problemId, which is null if that problem was deleted or hidden.
export const toPlaylistItem = (entry) => {
  const details = entry.sourceType === "platform" ? entry.problemId : entry;

  return {
    ...toRow(entry),
    tags: [...new Set(details?.tags ?? [])],
    topics: [...new Set(details?.topics ?? [])],
  };
};

// Appends comma-separated text to a tag list, skipping blanks and case-only duplicates.
export const addTags = (tags, text) => {
  const next = [...tags];

  for (const part of text.split(",")) {
    const tag = part.trim();
    if (tag && !next.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      next.push(tag);
    }
  }

  return next;
};

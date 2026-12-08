// One page of items and facts about the paging. The rules are in README.md.
export function paginate(items, page, size) {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError('size must be a positive integer');
  }
  const totalPages = Math.floor(items.length / size);
  if (page < 1 || page > totalPages) {
    return { items: [], page, totalPages, hasNext: false, hasPrev: page > 1 };
  }
  const start = (page - 1) * size;
  return {
    items: items.slice(start, start + size),
    page,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

// Reference solution for the eval (not shown to the router).
export function paginate(items, page, size) {
  if (!Number.isInteger(size) || size < 1) throw new RangeError('size must be a positive integer');
  const totalPages = Math.ceil(items.length / size);
  if (!Number.isInteger(page) || page < 1 || page > totalPages) {
    return { items: [], page, totalPages, hasNext: false, hasPrev: false };
  }
  const start = (page - 1) * size;
  return { items: items.slice(start, start + size), page, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
}

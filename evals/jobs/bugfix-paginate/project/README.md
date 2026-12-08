# paginate-lib

## paginate(items, page, size)

Returns one page of `items` and facts about the paging.

Rules:

1. `size` must be a positive integer; anything else throws a `RangeError`.
2. `totalPages` is the number of pages needed to show every item: `Math.ceil(items.length / size)`. An empty list has `0` pages.
3. `page` counts from 1. A `page` that is not an integer, or is outside `1..totalPages`, returns `items: []`, `hasNext: false` and `hasPrev: false`, with `page` and `totalPages` as usual.
4. Otherwise `items` is that page's slice, `hasNext` is `page < totalPages` and `hasPrev` is `page > 1`.
5. `items` is never changed.

The result is `{ items, page, totalPages, hasNext, hasPrev }`.

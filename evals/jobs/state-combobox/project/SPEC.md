# Combobox state

`src/combobox.js` exports `initialState(options)` and `reduce(state, event)`.

## State

```
{ open, query, active, options, filtered, selected }
```

- `open`: whether the list is showing.
- `query`: the text in the box.
- `active`: the index in `filtered` of the highlighted row, or `-1` for none.
- `options`: every option, an array of strings.
- `filtered`: the options that match `query`, in the order of `options`.
- `selected`: the option last chosen, or `null`.

**Matching.** An option matches a query when the option, in lower case, contains the query trimmed and in lower case. A blank query matches every option.

`initialState(options)` returns `{ open: false, query: '', active: -1, options: <a copy of options>, filtered: <another copy>, selected: null }`.

## reduce(state, event)

Returns the next state. It never changes `state` or anything in it. When this spec says **no change**, it returns `state` itself. Otherwise it returns a new object.

Opening, whichever event does it, sets `open: true`, recomputes `filtered` from `query`, and sets `active` to `0`, or to `-1` when `filtered` is empty, unless the event says otherwise.

| Event | When | Result |
|---|---|---|
| `{ type: 'open' }` | closed | open |
| | open | no change |
| `{ type: 'close' }` | open | `open: false`, `active: -1`; `query`, `filtered` and `selected` stay |
| | closed | no change |
| `{ type: 'input', value }` | any | `query: value`, then open (even if already open, `active` goes back to `0` or `-1`) |
| `{ type: 'key', key: 'ArrowDown' }` | closed | open |
| | open, `filtered` empty | no change |
| | open | `active` moves down one row, from the last row to `0`; from `-1` to `0` |
| `{ type: 'key', key: 'ArrowUp' }` | closed | open, with `active` on the last row (`-1` when `filtered` is empty) |
| | open, `filtered` empty | no change |
| | open | `active` moves up one row, from `0` or `-1` to the last row |
| `{ type: 'key', key: 'Enter' }` | open, `active` ≥ 0 | `selected` and `query` become `filtered[active]`, `filtered` is recomputed from the new `query`, `open: false`, `active: -1` |
| | otherwise | no change |
| `{ type: 'key', key: 'Escape' }` | open | as `close` |
| | closed, `query` not empty | `query: ''`, `filtered`: every option; `selected` stays |
| | closed, `query` empty | no change |
| `{ type: 'key', key: <any other> }` | any | no change |
| `{ type: 'setOptions', options }` | open | `options`: a copy of the new list, `filtered` recomputed; `active` stays on the same option text if that text is still in the new `filtered`, otherwise `0`, or `-1` when `filtered` is empty |
| | closed | `options` and `filtered` as above, `active` stays `-1` |
| any other `type` | any | no change |

`selected` keeps its value even when that option is no longer in `options`.

// Reference solution for the eval (not shown to the router).
const match = (options, query) => {
  const q = query.trim().toLowerCase();
  return options.filter((o) => o.toLowerCase().includes(q));
};

export function initialState(options) {
  return { open: false, query: '', active: -1, options: [...options], filtered: [...options], selected: null };
}

const opened = (state, activeLast = false) => {
  const filtered = match(state.options, state.query);
  const active = filtered.length === 0 ? -1 : activeLast ? filtered.length - 1 : 0;
  return { ...state, open: true, filtered, active };
};

export function reduce(state, event) {
  switch (event?.type) {
    case 'open':
      return state.open ? state : opened(state);
    case 'close':
      return state.open ? { ...state, open: false, active: -1 } : state;
    case 'input':
      return opened({ ...state, query: event.value });
    case 'setOptions': {
      const options = [...event.options];
      const filtered = match(options, state.query);
      if (!state.open) return { ...state, options, filtered, active: -1 };
      const current = state.active >= 0 ? state.filtered[state.active] : undefined;
      const kept = current === undefined ? -1 : filtered.indexOf(current);
      return { ...state, options, filtered, active: kept >= 0 ? kept : filtered.length ? 0 : -1 };
    }
    case 'key': {
      const n = state.filtered.length;
      switch (event.key) {
        case 'ArrowDown':
          if (!state.open) return opened(state);
          if (n === 0) return state;
          return { ...state, active: (state.active + 1) % n };
        case 'ArrowUp':
          if (!state.open) return opened(state, true);
          if (n === 0) return state;
          return { ...state, active: state.active <= 0 ? n - 1 : state.active - 1 };
        case 'Enter': {
          if (!state.open || state.active < 0) return state;
          const chosen = state.filtered[state.active];
          return { ...state, selected: chosen, query: chosen, filtered: match(state.options, chosen), open: false, active: -1 };
        }
        case 'Escape':
          if (state.open) return { ...state, open: false, active: -1 };
          if (state.query === '') return state;
          return { ...state, query: '', filtered: [...state.options] };
        default:
          return state;
      }
    }
    default:
      return state;
  }
}

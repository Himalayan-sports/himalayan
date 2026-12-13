// Tiny framework-agnostic store for state that needs to survive outside
// React's render tree (e.g. cached API responses shared by hooks/services).
// Not a Redux replacement — just a subscribe/get/set trio.

const listeners = new Set();
let state = {
  clubConfig: null, // populated by clubService once fetched, null = "use static defaults"
};

export const clubStore = {
  getState() {
    return state;
  },

  setState(partial) {
    state = { ...state, ...partial };
    listeners.forEach((listener) => listener(state));
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/**
 * localStorage wrapper. Storage can be blocked (private mode, school policies),
 * so every call is wrapped in try/catch and the app keeps working without it.
 */
export const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage unavailable: keep going without it */
    }
  },
};

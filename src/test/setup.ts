import { afterEach, vi } from "vitest";

// vitest-browser-react ya desmonta lo renderizado después de cada test.
afterEach(() => {
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

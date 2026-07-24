import "@testing-library/jest-dom";

// Polyfill IntersectionObserver for jsdom (used by LazyImage). Named
// differently from the global `IntersectionObserver` type on purpose - a jest
// stub is never going to structurally match the full real DOM interface (it
// keeps growing new members like `scrollMargin`), so the assignment below
// casts through `unknown` instead of asking TypeScript to verify every field.
class IntersectionObserverPolyfill {
  callback: IntersectionObserverCallback;
  root = null;
  rootMargin = "";
  thresholds: readonly number[] = [];
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }
  observe() {
    this.callback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

global.IntersectionObserver = IntersectionObserverPolyfill as unknown as typeof IntersectionObserver;

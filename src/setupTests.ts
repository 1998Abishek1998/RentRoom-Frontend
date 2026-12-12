import '@testing-library/jest-dom/vitest';

// antd's grid calls matchMedia, which jsdom lacks
window.matchMedia ??= (query: string) => ({
  matches: false, media: query, onchange: null,
  addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
});

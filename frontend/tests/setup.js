import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Mock services wait with delay(); skip the wait in tests so they run fast.
vi.mock('../src/utils/delay.js', () => ({ delay: () => Promise.resolve() }));

// jsdom does not implement scrolling; stub it so layout effects don't crash.
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

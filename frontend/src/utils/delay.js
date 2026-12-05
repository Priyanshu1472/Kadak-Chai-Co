// Waits for `ms` milliseconds. Used by mock services to imitate a network call.
export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

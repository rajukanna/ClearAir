import "@testing-library/jest-dom/vitest";

const store: Record<string, string> = {};
const mockStorage: Storage = {
  get length() {
    return Object.keys(store).length;
  },
  clear() {
    for (const k of Object.keys(store)) delete store[k];
  },
  getItem(key: string) {
    return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
  },
  key(index: number) {
    return Object.keys(store)[index] ?? null;
  },
  removeItem(key: string) {
    delete store[key];
  },
  setItem(key: string, value: string) {
    store[key] = String(value);
  },
};

Object.defineProperty(globalThis, "localStorage", {
  value: mockStorage,
  configurable: true,
});

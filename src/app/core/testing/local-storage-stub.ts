import { vi } from 'vitest';

/**
 * Installs a simple in-memory localStorage polyfill for tests.
 * The Vitest environment used by `@angular/build:unit-test` for service-only spec
 * files doesn't reliably expose a working `localStorage` global, so tests that
 * exercise AuthService (directly or via guards) need this stubbed in first.
 */
export function installLocalStorageStub(): void {
  const store = new Map<string, string>();
  const stub: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
  vi.stubGlobal('localStorage', stub);
}

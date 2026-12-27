import type { ISupportRequest } from "../interfaces/ISupportRequest.ts";
import type { ISupportStore } from "../interfaces/ISupportStore.ts";

/**
 * The help of a page: every `SupportButton` opens the one dialog of the
 * host through it.
 *
 * @param contactUrl The contact link of the installation, if it has one.
 * @returns The store, with the dialog closed.
 */
export function createSupportStore(contactUrl?: string): ISupportStore {
  let current: ISupportRequest | undefined;
  const listeners = new Set<() => void>();
  function set(next: ISupportRequest | undefined): void {
    if (next === current) return;
    current = next;
    for (const listener of Array.from(listeners)) listener();
  }
  return Object.freeze({
    contactUrl,
    get: () => current,
    open: (request: ISupportRequest) => set(Object.freeze({ ...request })),
    close: () => set(undefined),
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  });
}

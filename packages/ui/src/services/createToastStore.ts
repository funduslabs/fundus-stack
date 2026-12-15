import type { IToast } from "../interfaces/IToast.ts";
import type { IToastStore } from "../interfaces/IToastStore.ts";

/**
 * A list of toasts that tells its listeners about every change.
 *
 * @returns The store, empty.
 */
export function createToastStore(): IToastStore {
  let toasts: readonly IToast[] = [];
  const listeners = new Set<() => void>();
  function publish(next: readonly IToast[]): void {
    toasts = next;
    for (const listener of listeners) listener();
  }
  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read: () => toasts,
    put: (toast) => {
      const kept = toasts.filter((other) => other.isOpen || other.id === toast.id);
      const isKnown = kept.some((other) => other.id === toast.id);
      publish(isKnown ? kept.map((other) => (other.id === toast.id ? toast : other)) : [...kept, toast]);
    },
    close: (id) => {
      publish(
        toasts.map((toast) => (id === undefined || toast.id === id ? { ...toast, isOpen: false } : toast)),
      );
    },
  };
}

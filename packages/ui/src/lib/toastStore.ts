import type { IToast } from "../interfaces/IToast.ts";

/*
 * The toasts of the page. `@funduslabs/ui` is a shared singleton of the module
 * contract, so the host and every module write to this one list.
 */
const state: { toasts: readonly IToast[]; readonly listeners: (() => void)[] } = {
  toasts: [],
  listeners: [],
};

function publish(toasts: readonly IToast[]): void {
  state.toasts = toasts;
  for (const listener of state.listeners) listener();
}

/** The list `useSyncExternalStore` reads, and the two ways to change it. */
export const toastStore = {
  /** Calls `listener` after every change; returns how to stop. */
  subscribe(listener: () => void): () => void {
    state.listeners.push(listener);
    return () => {
      state.listeners.splice(state.listeners.indexOf(listener), 1);
    };
  },

  /** The toasts, oldest first. */
  read(): readonly IToast[] {
    return state.toasts;
  },

  /** Adds a toast, or replaces the one with its id, and drops dismissed ones. */
  put(toast: IToast): void {
    const kept = state.toasts.filter((other) => other.isOpen || other.id === toast.id);
    const isKnown = kept.some((other) => other.id === toast.id);
    publish(isKnown ? kept.map((other) => (other.id === toast.id ? toast : other)) : [...kept, toast]);
  },

  /** Dismisses the toast with this id, or every toast. */
  close(id?: string): void {
    publish(
      state.toasts.map((toast) =>
        id === undefined || toast.id === id ? { ...toast, isOpen: false } : toast,
      ),
    );
  },
};

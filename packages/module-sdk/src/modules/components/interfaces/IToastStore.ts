import type { IToast } from "./IToast.ts";

/** The toasts of the page, as `useSyncExternalStore` reads them, and the two ways to change them. */
export interface IToastStore {
  /** Calls `listener` after every change; returns how to stop. */
  readonly subscribe: (listener: () => void) => () => void;
  /** The toasts, oldest first. */
  readonly read: () => readonly IToast[];
  /** Adds a toast, or replaces the one with its id, and drops dismissed ones. */
  readonly put: (toast: IToast) => void;
  /** Dismisses the toast with this id, or every toast. */
  readonly close: (id?: string) => void;
}

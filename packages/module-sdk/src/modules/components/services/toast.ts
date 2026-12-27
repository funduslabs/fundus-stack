import type { ReactNode } from "react";
import { useToastStore } from "../clients/useToastStore.ts";
import type { IToastOptions } from "../interfaces/IToastOptions.ts";

/**
 * Shows a toast; the `Toaster` of the page renders it. `variant` picks the
 * icon (`success`, `error`, `warning`, `info`, `loading`); a toast with the
 * `id` of an earlier one replaces it.
 *
 * @param title What happened, in one line.
 * @param options The variant, a description, an action, the duration and the id.
 * @returns The id of the toast.
 */
export function toast(title: ReactNode, options: IToastOptions = {}): string {
  const id = options.id ?? crypto.randomUUID();
  useToastStore().put({ ...options, id, title, variant: options.variant ?? "default", isOpen: true });
  return id;
}

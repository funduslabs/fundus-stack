import { useToastStore } from "../clients/useToastStore.ts";

/**
 * Dismisses a toast.
 *
 * @param id The id `toast` returned; without it, every toast.
 */
export function dismissToast(id?: string): void {
  useToastStore().close(id);
}

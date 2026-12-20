import type { IPendingProductDeletion } from "../interfaces/IPendingProductDeletion.ts";

/**
 * The cursor value of a pending product deletion for a sort field: when the
 * product was disabled (`disabledAt`), or the id of the deletion.
 *
 * @param pending - The pending deletion.
 * @param field - The sort field; anything but `disabledAt` gives the id.
 * @returns The value as text, for the cursor.
 */
export function pendingProductDeletionSortValueOf(pending: IPendingProductDeletion, field: string): string {
  return field === "disabledAt" ? pending.deletion.disabledAt.toISOString() : pending.deletion.id;
}

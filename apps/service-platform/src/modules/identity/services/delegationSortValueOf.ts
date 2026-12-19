import type { IDelegation } from "../interfaces/IDelegation.ts";

/**
 * The cursor value of a delegation for a sort field (`createdAt` or `id`).
 *
 * @param delegation - The delegation the value is taken from.
 * @param field - The sort field; anything but `createdAt` gives the id.
 * @returns The value as text, for the cursor.
 */
export function delegationSortValueOf(delegation: IDelegation, field: string): string {
  return field === "createdAt" ? delegation.createdAt.toISOString() : delegation.id;
}

import type { IDelegation } from "../interfaces/IDelegation.ts";

/**
 * The cursor value of a delegation for a sort field (`createdAt` or `id`).
 */
export function delegationSortValueOf(delegation: IDelegation, field: string): string {
  return field === "createdAt" ? delegation.createdAt.toISOString() : delegation.id;
}

import type { Delegation } from "../interfaces/Delegation.ts";

/**
 * The cursor value of a delegation for a sort field (`createdAt` or `id`).
 */
export function delegationSortValueOf(delegation: Delegation, field: string): string {
  return field === "createdAt" ? delegation.createdAt.toISOString() : delegation.id;
}

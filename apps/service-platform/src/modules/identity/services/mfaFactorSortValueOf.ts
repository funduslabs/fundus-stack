import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";

/**
 * The cursor value of an authenticator app for a sort field (`createdAt`
 * or `id`).
 *
 * @param factor - The authenticator app the value is taken from.
 * @param field - The sort field; anything but `createdAt` gives the id.
 * @returns The value as text, for the cursor.
 */
export function mfaFactorSortValueOf(factor: IMfaFactor, field: string): string {
  return field === "createdAt" ? factor.createdAt.toISOString() : factor.id;
}

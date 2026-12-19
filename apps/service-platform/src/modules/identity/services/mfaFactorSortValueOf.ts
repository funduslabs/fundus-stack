import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";

/**
 * The cursor value of an authenticator app for a sort field (`createdAt`
 * or `id`).
 */
export function mfaFactorSortValueOf(factor: IMfaFactor, field: string): string {
  return field === "createdAt" ? factor.createdAt.toISOString() : factor.id;
}

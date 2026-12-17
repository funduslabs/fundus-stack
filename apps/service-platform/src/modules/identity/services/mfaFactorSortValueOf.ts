import type { MfaFactor } from "../interfaces/MfaFactor.ts";

/**
 * The cursor value of an authenticator app for a sort field (`createdAt`
 * or `id`).
 */
export function mfaFactorSortValueOf(factor: MfaFactor, field: string): string {
  return field === "createdAt" ? factor.createdAt.toISOString() : factor.id;
}

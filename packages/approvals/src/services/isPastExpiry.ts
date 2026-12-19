import type { IApprovalRequest } from "../interfaces/IApprovalRequest.ts";

/**
 * Whether `now` is at or after the request's `expiresAt`; `false` for
 * requests that never expire. Fails closed: a stored `expiresAt` that is not
 * a canonical ISO 8601 UTC time (as this package writes it) counts as expired.
 *
 * @param request - The approval request with its optional `expiresAt`.
 * @param now - The time to compare with.
 * @returns `true` when the request has expired at `now`, `false` otherwise.
 */
export function isPastExpiry(request: IApprovalRequest, now: Date): boolean {
  if (request.expiresAt === undefined) return false;
  const expiresAt = new Date(request.expiresAt);
  if (Number.isNaN(expiresAt.getTime()) || expiresAt.toISOString() !== request.expiresAt) return true;
  return now.getTime() >= expiresAt.getTime();
}

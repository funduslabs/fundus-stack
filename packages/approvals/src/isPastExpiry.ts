import type { ApprovalRequest } from "./interfaces/ApprovalRequest.ts";

/**
 * Whether `now` is at or after the request's `expiresAt`; `false` for
 * requests that never expire. Fails closed: a stored `expiresAt` that is not
 * a valid time counts as expired.
 */
export function isPastExpiry(request: ApprovalRequest, now: Date): boolean {
  if (request.expiresAt === undefined) return false;
  const expiresAt = Date.parse(request.expiresAt);
  return Number.isNaN(expiresAt) || now.getTime() >= expiresAt;
}

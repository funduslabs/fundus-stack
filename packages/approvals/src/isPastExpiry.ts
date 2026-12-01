import type { ApprovalRequest } from "./interfaces/ApprovalRequest.ts";

/** Whether `now` is at or after the request's `expiresAt`; `false` for requests that never expire. */
export function isPastExpiry(request: ApprovalRequest, now: Date): boolean {
  return request.expiresAt !== undefined && now.getTime() >= Date.parse(request.expiresAt);
}

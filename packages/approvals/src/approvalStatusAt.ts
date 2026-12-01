import { isPastExpiry } from "./isPastExpiry.ts";
import { isValidDate } from "./isValidDate.ts";
import type { ApprovalRequest } from "./interfaces/ApprovalRequest.ts";
import type { ApprovalStatus } from "./interfaces/ApprovalStatus.ts";

/**
 * The status to show at `now`: `expired` for a pending request past its
 * `expiresAt` that no one has expired yet, otherwise the stored status.
 * Throws a `RangeError` for an invalid `now`.
 */
export function approvalStatusAt(request: ApprovalRequest, now: Date = new Date()): ApprovalStatus {
  if (!isValidDate(now)) throw new RangeError("now is not a valid time.");
  return request.status === "pending" && isPastExpiry(request, now) ? "expired" : request.status;
}

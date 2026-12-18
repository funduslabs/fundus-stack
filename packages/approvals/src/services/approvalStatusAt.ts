import { ok, type IResult } from "@fundusstack/core";
import { failure } from "../errors/failure.ts";
import { isPastExpiry } from "./isPastExpiry.ts";
import { isValidDate } from "./isValidDate.ts";
import type { ApprovalFailure } from "../interfaces/ApprovalFailure.ts";
import type { ApprovalRequest } from "../interfaces/ApprovalRequest.ts";
import type { ApprovalStatus } from "../interfaces/ApprovalStatus.ts";

/**
 * The status to show at `now`: `expired` for a pending request past its
 * `expiresAt` that no one has expired yet, otherwise the stored status.
 * Fails with `invalid_request` for an invalid `now`.
 */
export function approvalStatusAt(
  request: ApprovalRequest,
  now: Date = new Date(),
): IResult<ApprovalStatus, ApprovalFailure> {
  if (!isValidDate(now)) return failure("invalid_request", "now is not a valid time.");
  return ok(request.status === "pending" && isPastExpiry(request, now) ? "expired" : request.status);
}

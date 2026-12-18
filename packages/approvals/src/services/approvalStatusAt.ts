import { ok, type IResult } from "@fundusstack/core";
import { failure } from "../errors/failure.ts";
import { isPastExpiry } from "./isPastExpiry.ts";
import { isValidDate } from "./isValidDate.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IApprovalRequest } from "../interfaces/IApprovalRequest.ts";
import type { IApprovalStatus } from "../interfaces/IApprovalStatus.ts";

/**
 * The status to show at `now`: `expired` for a pending request past its
 * `expiresAt` that no one has expired yet, otherwise the stored status.
 * Fails with `invalid_request` for an invalid `now`.
 */
export function approvalStatusAt(
  request: IApprovalRequest,
  now: Date = new Date(),
): IResult<IApprovalStatus, IApprovalFailure> {
  if (!isValidDate(now)) return failure("invalid_request", "now is not a valid time.");
  return ok(request.status === "pending" && isPastExpiry(request, now) ? "expired" : request.status);
}

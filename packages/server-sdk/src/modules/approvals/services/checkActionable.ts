import type { IResult } from "@fundusstack/platform-sdk/core";
import { failure } from "../errors/failure.ts";
import { isPastExpiry } from "./isPastExpiry.ts";
import { isValidDate } from "./isValidDate.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { ICheckActionableArgs } from "../interfaces/ICheckActionableArgs.ts";

/**
 * Checks that a principal of `tenantId` may still act on the request: a
 * valid `now`, same tenant, still pending, not past its expiry. Returns the
 * failure, or `undefined` when the request is actionable.
 *
 * @param input - The request, the tenant of the acting principal and the time of the action.
 * @returns `invalid_request`, `tenant_mismatch`, `request_closed` or `request_expired`, or `undefined` when the request is actionable.
 */
export function checkActionable(input: ICheckActionableArgs): IResult<never, IApprovalFailure> | undefined {
  const { request, tenantId, now } = input;
  if (!isValidDate(now)) return failure("invalid_request", "now is not a valid time.");
  if (tenantId !== request.tenantId) {
    return failure("tenant_mismatch", "The principal belongs to another tenant than the approval request.");
  }
  if (request.status !== "pending") {
    return failure("request_closed", `The approval request is already ${request.status}.`);
  }
  if (isPastExpiry(request, now)) {
    return failure("request_expired", "The approval request has expired and can no longer be decided.");
  }
  return undefined;
}

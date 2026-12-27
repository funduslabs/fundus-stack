import { ok, type IResult } from "@fundusstack/platform-sdk/core";
import { failure } from "../errors/failure.ts";
import { isPastExpiry } from "./isPastExpiry.ts";
import { isValidDate } from "./isValidDate.ts";
import { snapshotActor } from "./snapshotActor.ts";
import type { IApprovalChange } from "../interfaces/IApprovalChange.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IExpireApprovalRequestArgs } from "../interfaces/IExpireApprovalRequestArgs.ts";

/**
 * Marks a pending request past its `expiresAt` as expired, e.g. from the
 * product's worker. Fails with `invalid_request` (invalid `now`),
 * `tenant_mismatch`, `request_closed` or `not_expired`.
 *
 * @param input - The request, the tenant of the caller and the time to judge the expiry at.
 * @returns The `expired` change to store, or the failure code named above.
 */
export function expireApprovalRequest(
  input: IExpireApprovalRequestArgs,
): IResult<IApprovalChange, IApprovalFailure> {
  const { request, tenantId } = input;
  const now = input.now ?? new Date();
  if (!isValidDate(now)) return failure("invalid_request", "now is not a valid time.");
  if (tenantId !== request.tenantId) {
    return failure("tenant_mismatch", "The worker's tenant is not the approval request's tenant.");
  }
  if (request.status !== "pending") {
    return failure("request_closed", `The approval request is already ${request.status}.`);
  }
  if (!isPastExpiry(request, now)) {
    return failure("not_expired", "The approval request has not expired yet.");
  }
  const occurredAt = now.toISOString();
  const actor = snapshotActor(input.actor);
  return ok({
    kind: "expired",
    request: { ...request, status: "expired", closedAt: occurredAt, closedBy: actor },
    actor,
    occurredAt,
  });
}

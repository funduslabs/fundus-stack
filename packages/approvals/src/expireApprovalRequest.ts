import { ok, type Result } from "@funduslabs/core";
import { failure } from "./failure.ts";
import { isPastExpiry } from "./isPastExpiry.ts";
import type { ApprovalChange } from "./interfaces/ApprovalChange.ts";
import type { ApprovalFailure } from "./interfaces/ApprovalFailure.ts";
import type { ExpireApprovalRequestInput } from "./interfaces/ExpireApprovalRequestInput.ts";

/**
 * Marks a pending request past its `expiresAt` as expired, e.g. from the
 * product's worker. Fails with `request_closed` or `not_expired`.
 */
export function expireApprovalRequest(
  input: ExpireApprovalRequestInput,
): Result<ApprovalChange, ApprovalFailure> {
  const { request, actor } = input;
  const now = input.now ?? new Date();
  if (request.status !== "pending") {
    return failure("request_closed", `The approval request is already ${request.status}.`);
  }
  if (!isPastExpiry(request, now)) {
    return failure("not_expired", "The approval request has not expired yet.");
  }
  const occurredAt = now.toISOString();
  return ok({
    kind: "expired",
    request: { ...request, status: "expired", closedAt: occurredAt, closedBy: actor },
    actor,
    occurredAt,
  });
}

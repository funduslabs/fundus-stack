import { createId, ok, type Result } from "@funduslabs/core";
import { failure } from "./failure.ts";
import { normalizeReason } from "./normalizeReason.ts";
import type { ApprovalChange } from "./interfaces/ApprovalChange.ts";
import type { ApprovalFailure } from "./interfaces/ApprovalFailure.ts";
import type { CreateApprovalRequestInput } from "./interfaces/CreateApprovalRequestInput.ts";

/** Upper bound of `requiredApprovals`, to catch mistakes such as a missing unit. */
const MAX_REQUIRED_APPROVALS = 100;

/**
 * Creates a pending approval request and returns the `requested` change.
 * Fails with `invalid_request` for a blank tenant, subject or reason, a
 * `requiredApprovals` that is not an integer from 1 to 100, or an
 * `expiresAt` that is not in the future.
 */
export function createApprovalRequest(
  input: CreateApprovalRequestInput,
): Result<ApprovalChange, ApprovalFailure> {
  const { tenantId, subject, requester, policy, expiresAt } = input;
  const now = input.now ?? new Date();
  const reason = normalizeReason(input.reason);
  if (!tenantId.trim()) return failure("invalid_request", "The tenant is missing.");
  if (!subject.type.trim() || !subject.id.trim())
    return failure("invalid_request", "The subject needs a type and an id.");
  if (!reason) return failure("invalid_request", "The reason is missing.");
  if (
    !Number.isInteger(policy.requiredApprovals) ||
    policy.requiredApprovals < 1 ||
    policy.requiredApprovals > MAX_REQUIRED_APPROVALS
  ) {
    return failure(
      "invalid_request",
      `requiredApprovals must be an integer from 1 to ${MAX_REQUIRED_APPROVALS}.`,
    );
  }
  if (expiresAt !== undefined && !(expiresAt.getTime() > now.getTime())) {
    return failure("invalid_request", "expiresAt must be a valid time in the future.");
  }

  const occurredAt = now.toISOString();
  return ok({
    kind: "requested",
    request: {
      id: input.id ?? createId("apr", now.getTime()),
      tenantId,
      subject: { type: subject.type, id: subject.id },
      requester,
      reason,
      policy: {
        requiredApprovals: policy.requiredApprovals,
        separation: policy.separation,
        decisionReason: policy.decisionReason,
      },
      status: "pending",
      decisions: [],
      createdAt: occurredAt,
      ...(expiresAt === undefined ? {} : { expiresAt: expiresAt.toISOString() }),
    },
    actor: requester,
    occurredAt,
  });
}

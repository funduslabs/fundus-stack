import { createId, ok, type Result } from "@funduslabs/core";
import { failure } from "./failure.ts";
import { isValidDate } from "./isValidDate.ts";
import { normalizeReason } from "./normalizeReason.ts";
import { snapshotActor } from "./snapshotActor.ts";
import type { ApprovalChange } from "./interfaces/ApprovalChange.ts";
import type { ApprovalFailure } from "./interfaces/ApprovalFailure.ts";
import type { ApprovalReasonRule } from "./interfaces/ApprovalReasonRule.ts";
import type { ApprovalSeparation } from "./interfaces/ApprovalSeparation.ts";
import type { CreateApprovalRequestInput } from "./interfaces/CreateApprovalRequestInput.ts";

/** Upper bound of `requiredApprovals`, to catch mistakes such as a missing unit. */
const MAX_REQUIRED_APPROVALS = 100;

/** Valid values of `ApprovalPolicy.separation`, checked because policies often come from configuration. */
const SEPARATIONS: readonly ApprovalSeparation[] = ["four_eyes", "none"];

/** Valid values of `ApprovalPolicy.decisionReason`. */
const REASON_RULES: readonly ApprovalReasonRule[] = ["always", "rejection", "optional"];

/**
 * Creates a pending approval request and returns the `requested` change.
 * Fails with `invalid_request` for a blank tenant, subject or reason, an
 * unknown `separation` or `decisionReason`, a `requiredApprovals` that is not
 * an integer from 1 to 100, an invalid `now`, or an `expiresAt` that is not
 * in the future.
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
  if (!isValidDate(now)) return failure("invalid_request", "now is not a valid time.");
  if (!SEPARATIONS.includes(policy.separation)) {
    return failure("invalid_request", "separation must be four_eyes or none.");
  }
  if (!REASON_RULES.includes(policy.decisionReason)) {
    return failure("invalid_request", "decisionReason must be always, rejection or optional.");
  }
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
  const actor = snapshotActor(requester);
  return ok({
    kind: "requested",
    request: {
      id: input.id ?? createId("apr", now.getTime()),
      tenantId,
      subject: { type: subject.type, id: subject.id },
      requester: actor,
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
    actor,
    occurredAt,
  });
}

import { createUuidV7, ok, type IResult } from "@fundusstack/core";
import { checkPolicy } from "./checkPolicy.ts";
import { failure } from "../errors/failure.ts";
import { isValidDate } from "./isValidDate.ts";
import { normalizeReason } from "./normalizeReason.ts";
import { snapshotActor } from "./snapshotActor.ts";
import type { IApprovalChange } from "../interfaces/IApprovalChange.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { ICreateApprovalRequestArgs } from "../interfaces/ICreateApprovalRequestArgs.ts";

/**
 * Creates a pending approval request and returns the `requested` change.
 * Fails with `invalid_request` for a blank tenant, subject or reason, an
 * unknown `separation` or `decisionReason`, a `requiredApprovals` that is not
 * an integer from 1 to 100, an invalid `now`, or an `expiresAt` that is not
 * in the future.
 */
export function createApprovalRequest(
  input: ICreateApprovalRequestArgs,
): IResult<IApprovalChange, IApprovalFailure> {
  const { tenantId, subject, requester, policy, expiresAt } = input;
  const now = input.now ?? new Date();
  const reason = normalizeReason(input.reason);
  if (!tenantId.trim()) return failure("invalid_request", "The tenant is missing.");
  if (!subject.type.trim() || !subject.id.trim())
    return failure("invalid_request", "The subject needs a type and an id.");
  if (!reason) return failure("invalid_request", "The reason is missing.");
  if (!isValidDate(now)) return failure("invalid_request", "now is not a valid time.");
  const invalidPolicy = checkPolicy(policy);
  if (invalidPolicy) return invalidPolicy;
  if (expiresAt !== undefined && !(expiresAt.getTime() > now.getTime())) {
    return failure("invalid_request", "expiresAt must be a valid time in the future.");
  }

  const occurredAt = now.toISOString();
  const actor = snapshotActor(requester);
  return ok({
    kind: "requested",
    request: {
      id: input.id ?? createUuidV7(now.getTime()),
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

import { createUuidV7, ok, type IResult } from "@fundusstack/platform-sdk/core";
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
 *
 * @param input - The tenant, subject, requester, policy, optional reason and expiry, and the time of creation.
 * @returns The `requested` change to store, or `invalid_request` for the cases above.
 */
export function createApprovalRequest(
  input: ICreateApprovalRequestArgs,
): IResult<IApprovalChange, IApprovalFailure> {
  const { tenantId, subject, requester, policy, expiresAt } = input;
  const now = input.now ?? new Date();
  const reason = normalizeReason(input.reason);
  const invalidRequest = checkRequest(input, now);
  if (invalidRequest) return invalidRequest;
  // checkRequest has refused a blank reason; this narrows its type.
  if (!reason) return failure("invalid_request", "The reason is missing.");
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

/** The failure of a request with a blank tenant or subject, an invalid time or policy, or a past expiry. */
function checkRequest(
  input: ICreateApprovalRequestArgs,
  now: Date,
): IResult<never, IApprovalFailure> | undefined {
  const { tenantId, subject, expiresAt } = input;
  if (!tenantId.trim()) return failure("invalid_request", "The tenant is missing.");
  if (!subject.type.trim() || !subject.id.trim())
    return failure("invalid_request", "The subject needs a type and an id.");
  if (!normalizeReason(input.reason)) return failure("invalid_request", "The reason is missing.");
  if (!isValidDate(now)) return failure("invalid_request", "now is not a valid time.");
  const invalidPolicy = checkPolicy(input.policy);
  if (invalidPolicy) return invalidPolicy;
  if (expiresAt !== undefined && !(expiresAt.getTime() > now.getTime())) {
    return failure("invalid_request", "expiresAt must be a valid time in the future.");
  }
  return undefined;
}

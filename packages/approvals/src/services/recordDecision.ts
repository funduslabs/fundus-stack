import { ok, type IResult } from "@fundusstack/core";
import { checkActionable } from "./checkActionable.ts";
import { checkPolicy } from "./checkPolicy.ts";
import { countApprovers } from "./countApprovers.ts";
import { failure } from "../errors/failure.ts";
import { isSameActor } from "./isSameActor.ts";
import { normalizeReason } from "./normalizeReason.ts";
import { requiresReason } from "./requiresReason.ts";
import { snapshotActor } from "./snapshotActor.ts";
import type { ApprovalChange } from "../interfaces/ApprovalChange.ts";
import type { ApprovalChangeKind } from "../interfaces/ApprovalChangeKind.ts";
import type { ApprovalDecision } from "../interfaces/ApprovalDecision.ts";
import type { ApprovalFailure } from "../interfaces/ApprovalFailure.ts";
import type { ApprovalRequest } from "../interfaces/ApprovalRequest.ts";
import type { RecordDecisionInput } from "../interfaces/RecordDecisionInput.ts";

/**
 * Applies the decision rules shared by approving and rejecting, and returns
 * the change. A rejection closes the request at once; an approval closes it
 * when the policy's number of approvals is reached.
 */
export function recordDecision(input: RecordDecisionInput): IResult<ApprovalChange, ApprovalFailure> {
  const { request, approver, tenantId, outcome } = input;
  const now = input.now ?? new Date();
  const notActionable = checkActionable({ request, tenantId, now });
  if (notActionable) return notActionable;
  const invalidPolicy = checkPolicy(request.policy);
  if (invalidPolicy) return invalidPolicy;

  const byRequester = isSameActor(approver, request.requester);
  if (byRequester && request.policy.separation === "four_eyes") {
    return failure(
      "approver_is_requester",
      "Four eyes: the requester cannot decide their own approval request.",
    );
  }
  if (request.decisions.some((decision) => isSameActor(decision.approver, approver))) {
    return failure("already_decided", "This principal has already decided the approval request.");
  }
  const reason = normalizeReason(input.reason);
  if (!reason && requiresReason({ policy: request.policy, outcome })) {
    return failure(
      "reason_required",
      `A reason is required to ${outcome === "approved" ? "approve" : "reject"} this request.`,
    );
  }

  const occurredAt = now.toISOString();
  const actor = snapshotActor(approver);
  const decision: ApprovalDecision = {
    approver: actor,
    outcome,
    ...(reason === undefined ? {} : { reason }),
    decidedAt: occurredAt,
    byRequester,
  };
  const decisions = [...request.decisions, decision];
  const approvals = countApprovers(decisions);
  const kind: ApprovalChangeKind =
    outcome === "rejected"
      ? "rejected"
      : approvals >= request.policy.requiredApprovals
        ? "approved"
        : "approval_recorded";
  const updated: ApprovalRequest =
    kind === "approval_recorded"
      ? { ...request, decisions }
      : { ...request, decisions, status: outcome, closedAt: occurredAt, closedBy: actor };
  return ok({ kind, request: updated, actor, occurredAt, decision });
}

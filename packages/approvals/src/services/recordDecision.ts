import { ok, type IResult } from "@fundusstack/platform-sdk/core";
import { checkActionable } from "./checkActionable.ts";
import { checkPolicy } from "./checkPolicy.ts";
import { countApprovers } from "./countApprovers.ts";
import { failure } from "../errors/failure.ts";
import { isSameActor } from "./isSameActor.ts";
import { normalizeReason } from "./normalizeReason.ts";
import { requiresReason } from "./requiresReason.ts";
import { snapshotActor } from "./snapshotActor.ts";
import type { IApprovalChange } from "../interfaces/IApprovalChange.ts";
import type { IApprovalChangeKind } from "../interfaces/IApprovalChangeKind.ts";
import type { IApprovalDecision } from "../interfaces/IApprovalDecision.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IApprovalRequest } from "../interfaces/IApprovalRequest.ts";
import type { IRecordDecisionArgs } from "../interfaces/IRecordDecisionArgs.ts";

/**
 * Applies the decision rules shared by approving and rejecting, and returns
 * the change. A rejection closes the request at once; an approval closes it
 * when the policy's number of approvals is reached.
 *
 * @param input - The request, the deciding principal, the outcome, an optional reason and the time of the decision.
 * @returns The change to store, or the failure of the checks that apply to a decision.
 */
export function recordDecision(input: IRecordDecisionArgs): IResult<IApprovalChange, IApprovalFailure> {
  const { request, approver, outcome } = input;
  const now = input.now ?? new Date();
  const refused = checkDecision(input, now);
  if (refused) return refused;
  const isByRequester = isSameActor(approver, request.requester);
  const reason = normalizeReason(input.reason);
  const occurredAt = now.toISOString();
  const actor = snapshotActor(approver);
  const decision: IApprovalDecision = {
    approver: actor,
    outcome,
    ...(reason === undefined ? {} : { reason }),
    decidedAt: occurredAt,
    isByRequester,
  };
  const decisions = [...request.decisions, decision];
  const approvals = countApprovers(decisions);
  const kind: IApprovalChangeKind = kindOf(outcome, approvals >= request.policy.requiredApprovals);
  const updated: IApprovalRequest =
    kind === "approval_recorded"
      ? { ...request, decisions }
      : { ...request, decisions, status: outcome, closedAt: occurredAt, closedBy: actor };
  return ok({ kind, request: updated, actor, occurredAt, decision });
}

/**
 * The failure of a decision on a request that cannot be decided, with an
 * invalid policy, by the requester under four eyes, by a principal that has
 * decided before, or without a reason the policy requires.
 */
function checkDecision(input: IRecordDecisionArgs, now: Date): IResult<never, IApprovalFailure> | undefined {
  const { request, approver, tenantId, outcome } = input;
  const notActionable = checkActionable({ request, tenantId, now });
  if (notActionable) return notActionable;
  const invalidPolicy = checkPolicy(request.policy);
  if (invalidPolicy) return invalidPolicy;
  if (isSameActor(approver, request.requester) && request.policy.separation === "four_eyes") {
    return failure(
      "approver_is_requester",
      "Four eyes: the requester cannot decide their own approval request.",
    );
  }
  if (request.decisions.some((decision) => isSameActor(decision.approver, approver))) {
    return failure("already_decided", "This principal has already decided the approval request.");
  }
  if (!normalizeReason(input.reason) && requiresReason({ policy: request.policy, outcome })) {
    return failure(
      "reason_required",
      `A reason is required to ${outcome === "approved" ? "approve" : "reject"} this request.`,
    );
  }
  return undefined;
}

/** The kind of change a decision makes: a rejection, the approval that closes the request, or one more. */
function kindOf(outcome: IApprovalDecision["outcome"], isEnough: boolean): IApprovalChangeKind {
  if (outcome === "rejected") return "rejected";
  return isEnough ? "approved" : "approval_recorded";
}

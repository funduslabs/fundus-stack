import type { IApprovalRequest } from "../../approvals/interfaces/IApprovalRequest.ts";
import { approvalStatusAt } from "../../approvals/services/approvalStatusAt.ts";
import { type IActor, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isPseudonym } from "./isPseudonym.ts";
import type { IApprovalCheck } from "../interfaces/IApprovalCheck.ts";
import { REIDENTIFICATION_SUBJECT_TYPE } from "../constants/REIDENTIFICATION_SUBJECT_TYPE.ts";

/**
 * Throws `reidentification_not_approved` (409) unless the approval is an
 * approved four-eyes request of this tenant about this pseudonym, the
 * caller is its requester, enough people other than the requester approved
 * it, and it was approved within `maxAgeMs` and not before
 * `validFrom`. Requester and approvers are people: `user` actors that are
 * not pseudonymous; service accounts and the system never count. The
 * product checked the permissions before.
 *
 * @param approval - The approval request the product loaded.
 * @param input - What the approval is checked against: tenant, pseudonym, requester, time and age limits.
 * @returns Nothing when the approval fits, else `reidentification_not_approved` with the reason.
 */
export function checkReidentificationApproval(
  approval: IApprovalRequest,
  input: IApprovalCheck,
): IResult<void, IError<"reidentification_not_approved">> {
  const problem = scopeProblemOf(approval, input) ?? decisionProblemOf(approval, input);
  if (problem === undefined) return ok(undefined);
  return err({
    code: "reidentification_not_approved",
    detail: `The re-identification approval ${problem}.`,
    cause: { approvalId: approval.id },
  });
}

/** What makes the approval not one for this re-identification: tenant, subject, status or policy. */
function scopeProblemOf(approval: IApprovalRequest, input: IApprovalCheck): string | undefined {
  if (approval.tenantId !== input.tenantId) return "belongs to another tenant";
  if (approval.subject.type !== REIDENTIFICATION_SUBJECT_TYPE || approval.subject.id !== input.pseudonym) {
    return "is not about this pseudonym";
  }
  if (!isApprovedAt(approval, input.now)) return "is not approved";
  if (approval.policy.separation !== "four_eyes") return "is not a four-eyes approval";
  return undefined;
}

/** What makes the approval's decisions insufficient: approvers, requester or age. */
function decisionProblemOf(approval: IApprovalRequest, input: IApprovalCheck): string | undefined {
  const { requester } = approval;
  if (approversOf(approval).size < Math.max(1, approval.policy.requiredApprovals)) {
    return "lacks approvals by other people than the requester";
  }
  if (!isSame(input.requester, requester) || !isPerson(requester) || !isPerson(input.requester)) {
    return "was requested by someone else";
  }
  if (!isFresh(approval.closedAt, input)) return "is too old or from before a restore";
  return undefined;
}

/** The people other than the requester who approved, each once. */
function approversOf(approval: IApprovalRequest): ReadonlySet<string> {
  return new Set(
    approval.decisions
      .filter((decision) => decision.outcome === "approved" && !decision.isByRequester)
      .filter((decision) => isPerson(decision.approver) && !isSame(decision.approver, approval.requester))
      .map((decision) => JSON.stringify([decision.approver.type, decision.approver.id])),
  );
}

/** Same principal: type and id. */
function isSame(left: IActor, right: IActor): boolean {
  return left.type === right.type && left.id === right.id;
}

/**
 * A person: a `user` actor with a real user id. The id is checked too,
 * since an approval's snapshot of an actor may drop the `pseudonymous` marker.
 */
function isPerson(actor: IActor): boolean {
  return actor.type === "user" && !isPseudonym(actor.id);
}

/** Approved within `maxAgeMs` before `now` and not before `validFrom`. */
function isFresh(closedAt: string | undefined, input: IApprovalCheck): boolean {
  const approvedAt = closedAt === undefined ? Number.NaN : Date.parse(closedAt);
  if (Number.isNaN(approvedAt)) return false;
  if (input.validFrom !== undefined && approvedAt < input.validFrom.getTime()) return false;
  return input.now.getTime() - approvedAt <= input.maxAgeMs;
}

/** Whether the approval shows as approved at `now`; an invalid `now` does not. */
function isApprovedAt(approval: IApprovalRequest, now: Date): boolean {
  const status = approvalStatusAt(approval, now);
  return status.isOk && status.value === "approved";
}

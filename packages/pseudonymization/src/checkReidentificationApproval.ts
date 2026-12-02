import { type ApprovalRequest, approvalStatusAt } from "@funduslabs/approvals";
import { type Actor, FundusError } from "@funduslabs/core";
import { reidentificationSubjectType } from "./reidentificationSubjectType.ts";

/**
 * Throws `reidentification_not_approved` (403) unless the approval is an
 * approved four-eyes request of this tenant about this pseudonym, the
 * caller is its requester, and enough people other than the requester
 * approved it (ADR 0013 §1.3). Requester and approvers are people: `user`
 * actors that are not pseudonymous; service accounts and the system never count. The product checked the permissions before.
 */
export function checkReidentificationApproval(
  approval: ApprovalRequest,
  input: {
    readonly tenantId: string;
    readonly pseudonym: string;
    readonly requester: Actor;
    readonly now: Date;
  },
): void {
  const { requester } = approval;
  const approvers = new Set(
    approval.decisions
      .filter(
        (decision) => decision.outcome === "approved" && !decision.byRequester && isPerson(decision.approver),
      )
      .filter((decision) => !isSame(decision.approver, requester))
      .map((decision) => JSON.stringify([decision.approver.type, decision.approver.id])),
  );
  const problem =
    approval.tenantId !== input.tenantId
      ? "belongs to another tenant"
      : approval.subject.type !== reidentificationSubjectType || approval.subject.id !== input.pseudonym
        ? "is not about this pseudonym"
        : approvalStatusAt(approval, input.now) !== "approved"
          ? "is not approved"
          : approval.policy.separation !== "four_eyes"
            ? "is not a four-eyes approval"
            : approvers.size < Math.max(1, approval.policy.requiredApprovals)
              ? "lacks approvals by other people than the requester"
              : !isSame(input.requester, requester) || !isPerson(requester)
                ? "was requested by someone else"
                : undefined;
  if (problem !== undefined) {
    throw new FundusError("reidentification_not_approved", `The re-identification approval ${problem}.`, {
      status: 403,
      details: { approvalId: approval.id },
    });
  }
}

/** Same principal: type and id. */
function isSame(left: Actor, right: Actor): boolean {
  return left.type === right.type && left.id === right.id;
}

/** A person: a `user` actor with a real user id. */
function isPerson(actor: Actor): boolean {
  return actor.type === "user" && actor.pseudonymous !== true;
}

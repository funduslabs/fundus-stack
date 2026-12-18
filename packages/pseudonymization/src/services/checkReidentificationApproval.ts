import { type IApprovalRequest, approvalStatusAt } from "@fundusstack/approvals";
import { type IActor, err, type IError, type IResult, ok } from "@fundusstack/core";
import { isPseudonym } from "./isPseudonym.ts";
import { reidentificationSubjectType } from "../constants/reidentificationSubjectType.ts";

/** What a re-identification approval is checked against. */
interface ApprovalCheck {
  readonly tenantId: string;
  readonly pseudonym: string;
  readonly requester: IActor;
  readonly now: Date;
  /** Approvals closed before this time (a restore) are refused. */
  readonly validFrom: Date | undefined;
  /** How long after its approval a request can be used. */
  readonly maxAgeMs: number;
}

/**
 * Throws `reidentification_not_approved` (409) unless the approval is an
 * approved four-eyes request of this tenant about this pseudonym, the
 * caller is its requester, enough people other than the requester approved
 * it (ADR 0013 §1.3), and it was approved within `maxAgeMs` and not before
 * `validFrom`. Requester and approvers are people: `user` actors that are
 * not pseudonymous; service accounts and the system never count. The
 * product checked the permissions before.
 */
export function checkReidentificationApproval(
  approval: IApprovalRequest,
  input: ApprovalCheck,
): IResult<void, IError<"reidentification_not_approved">> {
  const { requester } = approval;
  const approvers = new Set(
    approval.decisions
      .filter((decision) => decision.outcome === "approved" && !decision.isByRequester)
      .filter((decision) => isPerson(decision.approver) && !isSame(decision.approver, requester))
      .map((decision) => JSON.stringify([decision.approver.type, decision.approver.id])),
  );
  const problem =
    approval.tenantId !== input.tenantId
      ? "belongs to another tenant"
      : approval.subject.type !== reidentificationSubjectType || approval.subject.id !== input.pseudonym
        ? "is not about this pseudonym"
        : !isApprovedAt(approval, input.now)
          ? "is not approved"
          : approval.policy.separation !== "four_eyes"
            ? "is not a four-eyes approval"
            : approvers.size < Math.max(1, approval.policy.requiredApprovals)
              ? "lacks approvals by other people than the requester"
              : !isSame(input.requester, requester) || !isPerson(requester) || !isPerson(input.requester)
                ? "was requested by someone else"
                : !isFresh(approval.closedAt, input)
                  ? "is too old or from before a restore"
                  : undefined;
  if (problem === undefined) return ok(undefined);
  return err({
    code: "reidentification_not_approved",
    detail: `The re-identification approval ${problem}.`,
    cause: { approvalId: approval.id },
  });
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
function isFresh(closedAt: string | undefined, input: ApprovalCheck): boolean {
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

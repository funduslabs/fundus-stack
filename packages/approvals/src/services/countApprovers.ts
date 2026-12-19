import type { IApprovalDecision } from "../interfaces/IApprovalDecision.ts";

/** Counts the different principals (by actor type and id) that approved.
 *
 * @param decisions - The decisions recorded on a request.
 * @returns The number of different principals with an `approved` decision.
 */
export function countApprovers(decisions: readonly IApprovalDecision[]): number {
  const approvers = new Set(
    decisions
      .filter((decision) => decision.outcome === "approved")
      .map((decision) => JSON.stringify([decision.approver.type, decision.approver.id])),
  );
  return approvers.size;
}

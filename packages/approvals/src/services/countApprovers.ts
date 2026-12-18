import type { IApprovalDecision } from "../interfaces/IApprovalDecision.ts";

/** Counts the different principals (by actor type and id) that approved. */
export function countApprovers(decisions: readonly IApprovalDecision[]): number {
  const approvers = new Set(
    decisions
      .filter((decision) => decision.outcome === "approved")
      .map((decision) => JSON.stringify([decision.approver.type, decision.approver.id])),
  );
  return approvers.size;
}

import type { ApprovalDecision } from "../interfaces/ApprovalDecision.ts";

/** Counts the different principals (by actor type and id) that approved. */
export function countApprovers(decisions: readonly ApprovalDecision[]): number {
  const approvers = new Set(
    decisions
      .filter((decision) => decision.outcome === "approved")
      .map((decision) => JSON.stringify([decision.approver.type, decision.approver.id])),
  );
  return approvers.size;
}

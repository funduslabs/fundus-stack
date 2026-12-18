import type { IApprovalOutcome } from "./IApprovalOutcome.ts";
import type { IApprovalRequestDecision } from "./IApprovalRequestDecision.ts";

/** What `recordDecision` needs: a decision input and its outcome. */
export interface IRecordDecisionArgs extends IApprovalRequestDecision {
  /** Whether the approver approves or rejects. */
  readonly outcome: IApprovalOutcome;
}

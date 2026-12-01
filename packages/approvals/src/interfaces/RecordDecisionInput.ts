import type { ApprovalOutcome } from "./ApprovalOutcome.ts";
import type { DecideApprovalRequestInput } from "./DecideApprovalRequestInput.ts";

/** What `recordDecision` needs: a decision input and its outcome. */
export interface RecordDecisionInput extends DecideApprovalRequestInput {
  /** Whether the approver approves or rejects. */
  readonly outcome: ApprovalOutcome;
}

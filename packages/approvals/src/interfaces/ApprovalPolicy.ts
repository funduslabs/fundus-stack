import type { ApprovalReasonRule } from "./ApprovalReasonRule.ts";
import type { ApprovalSeparation } from "./ApprovalSeparation.ts";

/**
 * The rules one kind of approval request follows. The product chooses them
 * per request type; they are stored with the request so later rule changes
 * do not change requests that are already open. A stored value this package
 * does not know is treated as the strictest one (four eyes, reason required).
 */
export interface ApprovalPolicy {
  /** How many different principals must approve before the request is approved; an integer of at least 1. */
  readonly requiredApprovals: number;
  /** Whether the requester may decide their own request. */
  readonly separation: ApprovalSeparation;
  /** When a decision must carry a reason. */
  readonly decisionReason: ApprovalReasonRule;
}

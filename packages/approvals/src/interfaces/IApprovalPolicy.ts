import type { IApprovalReasonRule } from "./IApprovalReasonRule.ts";
import type { IApprovalSeparation } from "./IApprovalSeparation.ts";

/**
 * The rules one kind of approval request follows. The product chooses them
 * per request type; they are stored with the request so later rule changes
 * do not change requests that are already open. Decisions on a stored policy
 * with values this package does not know fail with `invalid_request`.
 */
export interface IApprovalPolicy {
  /** How many different principals must approve before the request is approved; an integer of at least 1. */
  readonly requiredApprovals: number;
  /** Whether the requester may decide their own request. */
  readonly separation: IApprovalSeparation;
  /** When a decision must carry a reason. */
  readonly decisionReason: IApprovalReasonRule;
}

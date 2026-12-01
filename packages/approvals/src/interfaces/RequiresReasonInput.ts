import type { ApprovalOutcome } from "./ApprovalOutcome.ts";
import type { ApprovalPolicy } from "./ApprovalPolicy.ts";

/** What `requiresReason` needs. */
export interface RequiresReasonInput {
  /** The policy stored with the request. */
  readonly policy: ApprovalPolicy;
  /** The decision being made. */
  readonly outcome: ApprovalOutcome;
}

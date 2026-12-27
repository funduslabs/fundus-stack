import type { IApprovalOutcome } from "./IApprovalOutcome.ts";
import type { IApprovalPolicy } from "./IApprovalPolicy.ts";

/** What `requiresReason` needs. */
export interface IRequiresReasonArgs {
  /** The policy stored with the request. */
  readonly policy: IApprovalPolicy;
  /** The decision being made. */
  readonly outcome: IApprovalOutcome;
}

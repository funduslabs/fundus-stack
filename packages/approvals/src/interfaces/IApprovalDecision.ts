import type { IIdentifiedActor } from "@fundusstack/platform-sdk/core";
import type { IApprovalOutcome } from "./IApprovalOutcome.ts";

/** One principal's decision about an approval request. */
export interface IApprovalDecision {
  /** Who decided. */
  readonly approver: IIdentifiedActor;
  /** Whether they approved or rejected. */
  readonly outcome: IApprovalOutcome;
  /** Why, when given; required as the request's policy says. */
  readonly reason?: string;
  /** When they decided, ISO 8601 UTC. */
  readonly decidedAt: string;
  /** `true` when the approver is the requester (only possible with separation `none`). */
  readonly isByRequester: boolean;
}

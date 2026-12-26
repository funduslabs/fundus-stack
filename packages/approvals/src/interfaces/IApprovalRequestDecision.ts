import type { IIdentifiedActor } from "@fundusstack/platform-sdk/core";
import type { IApprovalRequest } from "./IApprovalRequest.ts";

/**
 * What {@link approveApprovalRequest} and {@link rejectApprovalRequest} need.
 * The product has already checked that `approver` holds its approve
 * permission for the subject.
 */
export interface IApprovalRequestDecision {
  /** The request as stored. */
  readonly request: IApprovalRequest;
  /** Who decides. */
  readonly approver: IIdentifiedActor;
  /** Tenant of the approver, taken from the verified request JWT. */
  readonly tenantId: string;
  /** Why; required as the request's policy says. */
  readonly reason?: string;
  /** The current time; defaults to now. */
  readonly now?: Date;
}

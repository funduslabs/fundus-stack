import type { IIdentifiedActor } from "@fundusstack/platform-sdk/core";
import type { IApprovalRequest } from "./IApprovalRequest.ts";

/**
 * What {@link withdrawApprovalRequest} needs. Who may withdraw (usually the
 * requester) is the product's permission check.
 */
export interface IWithdrawApprovalRequestArgs {
  /** The request as stored. */
  readonly request: IApprovalRequest;
  /** Who withdraws it. */
  readonly actor: IIdentifiedActor;
  /** Tenant of the actor, taken from the verified request JWT. */
  readonly tenantId: string;
  /** Why, when given. */
  readonly reason?: string;
  /** The current time; defaults to now. */
  readonly now?: Date;
}

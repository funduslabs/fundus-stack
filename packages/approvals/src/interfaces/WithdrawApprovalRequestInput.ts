import type { IIdentifiedActor } from "@fundusstack/core";
import type { ApprovalRequest } from "./ApprovalRequest.ts";

/**
 * What {@link withdrawApprovalRequest} needs. Who may withdraw (usually the
 * requester) is the product's permission check.
 */
export interface WithdrawApprovalRequestInput {
  /** The request as stored. */
  readonly request: ApprovalRequest;
  /** Who withdraws it. */
  readonly actor: IIdentifiedActor;
  /** Tenant of the actor, taken from the verified request JWT. */
  readonly tenantId: string;
  /** Why, when given. */
  readonly reason?: string;
  /** The current time; defaults to now. */
  readonly now?: Date;
}

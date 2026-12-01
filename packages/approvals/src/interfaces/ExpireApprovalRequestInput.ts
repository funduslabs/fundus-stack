import type { Actor } from "@funduslabs/core";
import type { ApprovalRequest } from "./ApprovalRequest.ts";

/** What {@link expireApprovalRequest} needs. */
export interface ExpireApprovalRequestInput {
  /** The request as stored. */
  readonly request: ApprovalRequest;
  /** Who expires it, usually a `system` actor of the product's worker. */
  readonly actor: Actor;
  /** The current time; defaults to now. */
  readonly now?: Date;
}

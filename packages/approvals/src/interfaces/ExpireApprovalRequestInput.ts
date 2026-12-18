import type { IActor } from "@fundusstack/core";
import type { ApprovalRequest } from "./ApprovalRequest.ts";

/** What {@link expireApprovalRequest} needs. */
export interface ExpireApprovalRequestInput {
  /** The request as stored. */
  readonly request: ApprovalRequest;
  /** Tenant the worker processes, from its own tenant-scoped query; must be the request's. */
  readonly tenantId: string;
  /** Who expires it, usually a `system` actor of the product's worker. */
  readonly actor: IActor;
  /** The current time; defaults to now. */
  readonly now?: Date;
}

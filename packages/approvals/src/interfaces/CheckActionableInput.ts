import type { ApprovalRequest } from "./ApprovalRequest.ts";

/** What `checkActionable` needs. */
export interface CheckActionableInput {
  /** The request as stored. */
  readonly request: ApprovalRequest;
  /** Tenant of the acting principal. */
  readonly tenantId: string;
  /** The current time. */
  readonly now: Date;
}

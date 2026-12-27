import type { IApprovalRequest } from "./IApprovalRequest.ts";

/** What `checkActionable` needs. */
export interface ICheckActionableArgs {
  /** The request as stored. */
  readonly request: IApprovalRequest;
  /** Tenant of the acting principal. */
  readonly tenantId: string;
  /** The current time. */
  readonly now: Date;
}

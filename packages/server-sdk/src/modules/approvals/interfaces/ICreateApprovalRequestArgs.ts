import type { IActor } from "@fundusstack/platform-sdk/core";
import type { IApprovalPolicy } from "./IApprovalPolicy.ts";
import type { IApprovalSubject } from "./IApprovalSubject.ts";

/** What {@link createApprovalRequest} needs. */
export interface ICreateApprovalRequestArgs {
  /** Tenant of the requester, taken from the verified request JWT. */
  readonly tenantId: string;
  /** The resource that needs approval. */
  readonly subject: IApprovalSubject;
  /** Who asks for approval: a principal, or `system` for a request the product raises itself. */
  readonly requester: IActor;
  /** Why; must not be blank. */
  readonly reason: string;
  /** The rules of this kind of request. */
  readonly policy: IApprovalPolicy;
  /** From when on the request can no longer be decided; absent: never. */
  readonly expiresAt?: Date;
  /** Id to use instead of a new one. */
  readonly id?: string;
  /** The current time; defaults to now. */
  readonly now?: Date;
}

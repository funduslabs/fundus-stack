import type { IIdentifiedActor } from "@fundusstack/core";
import type { ApprovalPolicy } from "./ApprovalPolicy.ts";
import type { ApprovalSubject } from "./ApprovalSubject.ts";

/** What {@link createApprovalRequest} needs. */
export interface CreateApprovalRequestInput {
  /** Tenant of the requester, taken from the verified request JWT. */
  readonly tenantId: string;
  /** The resource that needs approval. */
  readonly subject: ApprovalSubject;
  /** Who asks for approval. */
  readonly requester: IIdentifiedActor;
  /** Why; must not be blank. */
  readonly reason: string;
  /** The rules of this kind of request. */
  readonly policy: ApprovalPolicy;
  /** From when on the request can no longer be decided; absent: never. */
  readonly expiresAt?: Date;
  /** Id to use instead of a new one. */
  readonly id?: string;
  /** The current time; defaults to now. */
  readonly now?: Date;
}

import type { IActor } from "@fundusstack/platform-sdk/core";
import type { IApprovalDecision } from "./IApprovalDecision.ts";
import type { IApprovalPolicy } from "./IApprovalPolicy.ts";
import type { IApprovalStatus } from "./IApprovalStatus.ts";
import type { IApprovalSubject } from "./IApprovalSubject.ts";

/**
 * A request for approval of a product resource. The product stores it in
 * its own tables; every function of this package returns a new record and
 * never changes the one it was given.
 */
export interface IApprovalRequest {
  /** Globally unique id, prefix `apr`. */
  readonly id: string;
  /** Tenant the request belongs to; only principals of this tenant can act on it. */
  readonly tenantId: string;
  /** The resource that needs approval. */
  readonly subject: IApprovalSubject;
  /** Who asked for approval: a principal, or `system` for a request the product raised itself. */
  readonly requester: IActor;
  /** Why the requester asks. */
  readonly reason: string;
  /** The rules this request follows, fixed when it was created. */
  readonly policy: IApprovalPolicy;
  /** Where the request stands. */
  readonly status: IApprovalStatus;
  /** The decisions so far, oldest first. */
  readonly decisions: readonly IApprovalDecision[];
  /** When the request was created, ISO 8601 UTC. */
  readonly createdAt: string;
  /** From when on the request can no longer be decided, ISO 8601 UTC; absent: never. */
  readonly expiresAt?: string;
  /** When the request reached a final status, ISO 8601 UTC. */
  readonly closedAt?: string;
  /** Who closed it: the last approver, the rejecter, the withdrawer, or whoever expired it. */
  readonly closedBy?: IActor;
  /** Why the request was withdrawn, when given. */
  readonly withdrawalReason?: string;
}

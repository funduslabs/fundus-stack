import type { IActor, IIdentifiedActor } from "@fundusstack/core";
import type { ApprovalDecision } from "./ApprovalDecision.ts";
import type { ApprovalPolicy } from "./ApprovalPolicy.ts";
import type { ApprovalStatus } from "./ApprovalStatus.ts";
import type { ApprovalSubject } from "./ApprovalSubject.ts";

/**
 * A request for approval of a product resource. The product stores it in
 * its own tables; every function of this package returns a new record and
 * never changes the one it was given.
 */
export interface ApprovalRequest {
  /** Globally unique id, prefix `apr`. */
  readonly id: string;
  /** Tenant the request belongs to; only principals of this tenant can act on it. */
  readonly tenantId: string;
  /** The resource that needs approval. */
  readonly subject: ApprovalSubject;
  /** Who asked for approval. */
  readonly requester: IIdentifiedActor;
  /** Why the requester asks. */
  readonly reason: string;
  /** The rules this request follows, fixed when it was created. */
  readonly policy: ApprovalPolicy;
  /** Where the request stands. */
  readonly status: ApprovalStatus;
  /** The decisions so far, oldest first. */
  readonly decisions: readonly ApprovalDecision[];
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

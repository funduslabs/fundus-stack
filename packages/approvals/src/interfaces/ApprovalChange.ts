import type { IActor } from "@fundusstack/core";
import type { ApprovalChangeKind } from "./ApprovalChangeKind.ts";
import type { ApprovalDecision } from "./ApprovalDecision.ts";
import type { ApprovalRequest } from "./ApprovalRequest.ts";

/**
 * A state change of an approval request. The product saves `request` and
 * emits a `EventEnvelope` for it in the same transaction (with
 * `tenantId: request.tenantId`, `actor`, `occurredAt`).
 */
export interface ApprovalChange {
  /** What changed. */
  readonly kind: ApprovalChangeKind;
  /** The request after the change; the record to save. */
  readonly request: ApprovalRequest;
  /** Who caused the change. */
  readonly actor: IActor;
  /** When it happened, ISO 8601 UTC. */
  readonly occurredAt: string;
  /** The decision that caused it, for `approval_recorded`, `approved` and `rejected`. */
  readonly decision?: ApprovalDecision;
}

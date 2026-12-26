import type { IActor } from "@fundusstack/platform-sdk/core";
import type { IApprovalChangeKind } from "./IApprovalChangeKind.ts";
import type { IApprovalDecision } from "./IApprovalDecision.ts";
import type { IApprovalRequest } from "./IApprovalRequest.ts";

/**
 * A state change of an approval request. The product saves `request` and
 * emits a `EventEnvelope` for it in the same transaction (with
 * `tenantId: request.tenantId`, `actor`, `occurredAt`).
 */
export interface IApprovalChange {
  /** What changed. */
  readonly kind: IApprovalChangeKind;
  /** The request after the change; the record to save. */
  readonly request: IApprovalRequest;
  /** Who caused the change. */
  readonly actor: IActor;
  /** When it happened, ISO 8601 UTC. */
  readonly occurredAt: string;
  /** The decision that caused it, for `approval_recorded`, `approved` and `rejected`. */
  readonly decision?: IApprovalDecision;
}

import type { RelationshipUpdate } from "../../clients/spicedb/interfaces/RelationshipUpdate.ts";

/**
 * An outbox message that carries SpiceDB relationship changes of a state
 * change (ADR G-0011 §7.4.10).
 */
export interface OutboxRelationshipWritePayload {
  /** Kind of the message. */
  readonly kind: "relationshipWrite";
  /** The changes, applied atomically. */
  readonly updates: readonly RelationshipUpdate[];
}

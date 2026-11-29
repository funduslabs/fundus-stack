/**
 * An outbox message with one relationship write, as the service writes it.
 */
export interface OutboxRelationshipInput {
  /** Connection URL of the application role. */
  readonly url: string;
  /** Tenant of the message. */
  readonly tenantId: string;
  /** Id of the message. */
  readonly id: string;
  /** The relationship, `type:id#relation@type:id`. */
  readonly relationship: string;
}

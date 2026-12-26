/**
 * A queued relationship delete to apply.
 */
export interface IRelationshipDeleteDelivery<TFilter> {
  /** Tenant of the state change; the delete belongs to it alone. */
  readonly tenantId: string;
  /** Id of the outbox message. */
  readonly messageId: string;
  /** The relationships to delete. */
  readonly filter: TFilter;
  /** The product's resource the ZedToken belongs to, as queued. */
  readonly resource?: string;
}

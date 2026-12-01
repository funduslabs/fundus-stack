/**
 * A product of one tenant at a moment.
 */
export interface TenantProductAtInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The product slug. */
  readonly product: string;
  /** The moment asked about, e.g. when an event occurred. */
  readonly at: Date;
}

/**
 * A product enabled for a tenant.
 */
export interface IEnabledProduct {
  /** The tenant. */
  readonly tenantId: string;
  /** The product slug. */
  readonly product: string;
  /** When it was enabled. */
  readonly enabledAt: Date;
}

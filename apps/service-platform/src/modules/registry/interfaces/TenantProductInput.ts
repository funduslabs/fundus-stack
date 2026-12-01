/**
 * A product of one tenant.
 */
export interface TenantProductInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The product slug. */
  readonly product: string;
}

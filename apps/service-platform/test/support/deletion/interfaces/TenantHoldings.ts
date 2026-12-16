/**
 * What the installation holds of one tenant.
 */
export interface TenantHoldings {
  /** The ids of the tenant and of the SpiceDB objects its rows are. */
  readonly objects: readonly string[];
  /** Rows per table with a `tenant_id`, only tables that hold some. */
  readonly rows: Readonly<Record<string, number>>;
  /** SpiceDB relationships that name one of `objects`, sorted. */
  readonly relationships: readonly string[];
}

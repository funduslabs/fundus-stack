/**
 * A query of the application role inside a transaction of one tenant.
 */
export interface IQueryAsTenantArgs {
  /** Connection URL of the application role. */
  readonly url: string;
  /** Tenant set as `app.tenant_id` for the transaction. */
  readonly tenantId: string;
}

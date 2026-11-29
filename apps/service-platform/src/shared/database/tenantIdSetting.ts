/**
 * The PostgreSQL setting that holds the tenant of the current transaction.
 * `withTenantTransaction` sets it with `SET LOCAL` semantics; the row-level
 * security policies of every tenant table compare `tenant_id` with it.
 */
export const tenantIdSetting = "app.tenant_id";

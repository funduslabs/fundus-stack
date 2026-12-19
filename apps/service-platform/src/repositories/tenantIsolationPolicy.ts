import { sql } from "drizzle-orm";
import { type PgPolicy, pgPolicy } from "drizzle-orm/pg-core";

/**
 * The row-level security policy every tenant table has: rows are visible
 * and writable only when their `tenant_id` is the tenant of the current
 * transaction (`app.tenant_id`, see `TENANT_ID_SETTING`). Without
 * `withTenantTransaction` no row matches. Each tenant table also needs
 * `FORCE ROW LEVEL SECURITY`, which Drizzle Kit does not write: add it to
 * the migration by hand.
 *
 * @returns The `tenant_isolation` policy for all commands.
 */
export function tenantIsolationPolicy(): PgPolicy {
  const sameTenant = sql`tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`;
  return pgPolicy("tenant_isolation", {
    as: "permissive",
    for: "all",
    using: sameTenant,
    withCheck: sameTenant,
  });
}

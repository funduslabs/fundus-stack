import { useDatabase } from "./database/useDatabase.ts";
import type { TenantFixture } from "./interfaces/TenantFixture.ts";

/**
 * Creates a tenant row directly in `tenancy_tenant`, as the superuser.
 * Stands in for `POST /tenants` until the operator API is built (FUN-20);
 * then `Given a tenant` creates tenants through the API instead.
 */
export async function insertTenant(url: string, tenant: TenantFixture): Promise<void> {
  await useDatabase(
    url,
    (sql) =>
      sql`insert into platform.tenancy_tenant (id, slug, name) values (${tenant.id}, ${tenant.slug}, ${tenant.alias})`,
  );
}

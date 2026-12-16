import { useDatabase } from "@fundusstack/testing";
import { superuserUrl } from "../database/superuserUrl.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import { readTestRelationships } from "../spiceDb/readTestRelationships.ts";
import type { TenantHoldings } from "./interfaces/TenantHoldings.ts";

/** Tables whose rows come and go by themselves (retries, retention), so their count is no comparison. */
const PASSING_TABLES: ReadonlySet<string> = new Set(["outbox_message", "webhooks_delivery"]);

/** Tables whose ids are SpiceDB objects of their tenant. */
const OBJECT_TABLES = ["directory_user", "directory_team", "directory_service_account", "access_role"];

/**
 * What the installation holds of a tenant: its rows per table and the SpiceDB
 * relationships that name it or one of its objects. The objects are read from
 * the database now, or given when the tenant is gone from it.
 */
export async function holdingsOf(
  world: PlatformWorld,
  alias: string,
  known?: readonly string[],
): Promise<TenantHoldings> {
  const tenantId = requireTenant(world, alias).id;
  const { rows, ids } = await useDatabase(superuserUrl(world), async (sql) => {
    const tables = await sql<{ name: string }[]>`select table_name as name from information_schema.columns
      where table_schema = 'platform' and column_name = 'tenant_id' order by table_name`;
    const counts: Record<string, number> = {};
    for (const { name } of tables) {
      if (PASSING_TABLES.has(name)) continue;
      const [row] = await sql<{ count: number }[]>`select count(*)::int as count
        from platform.${sql(name)} where tenant_id = ${tenantId}`;
      if ((row?.count ?? 0) > 0) counts[name] = row?.count ?? 0;
    }
    const objects = [tenantId];
    for (const table of OBJECT_TABLES) {
      const found = await sql<{ id: string }[]>`select id from platform.${sql(table)}
        where tenant_id = ${tenantId}`;
      objects.push(...found.map((row) => row.id));
    }
    return { rows: counts, ids: objects };
  });
  const objects = known ?? ids;
  const relationships = (await readTestRelationships(world.environment.spiceDb))
    .filter((relationship) => relationship.ids.some((id) => objects.includes(id)))
    .map((relationship) => relationship.text);
  return { objects, rows, relationships };
}

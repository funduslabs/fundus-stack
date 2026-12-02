import { useDatabase } from "../../postgres/useDatabase.ts";
import type { TableSecurity } from "./interfaces/TableSecurity.ts";

/**
 * Every ordinary and partitioned table of a schema with its row-level
 * security settings and whether it has a `tenant_id` column.
 */
export function readTableSecurity(url: string, schema: string): Promise<TableSecurity[]> {
  return useDatabase(
    url,
    (sql) =>
      sql<TableSecurity[]>`
        select c.relname as name, c.relrowsecurity as enabled, c.relforcerowsecurity as forced,
          exists (
            select 1 from pg_attribute a
            where a.attrelid = c.oid and a.attname = 'tenant_id' and not a.attisdropped
          ) as "hasTenantId",
          array(select polname::text from pg_policy where polrelid = c.oid order by polname) as policies
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = ${schema} and c.relkind in ('r', 'p')
        order by c.relname`,
  );
}

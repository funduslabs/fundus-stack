import { useDatabase } from "./useDatabase.ts";
import type { ITableSecurity } from "../interfaces/ITableSecurity.ts";

/**
 * Every ordinary and partitioned table of a schema with its row-level
 * security settings and whether it has a `tenant_id` column.
 *
 * @param url - The connection URL of the PostgreSQL database to inspect.
 * @param schema - The schema whose tables are read.
 * @returns One entry per table, ordered by name, with its policy names.
 */
export function readTableSecurity(url: string, schema: string): Promise<ITableSecurity[]> {
  return useDatabase(
    url,
    (sql) =>
      sql<ITableSecurity[]>`
        select c.relname as name, c.relrowsecurity as "isEnabled", c.relforcerowsecurity as "isForced",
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

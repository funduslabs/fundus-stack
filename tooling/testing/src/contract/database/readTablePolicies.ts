import { useDatabase } from "../../postgres/useDatabase.ts";
import type { TablePolicy } from "./interfaces/TablePolicy.ts";

/**
 * The permissive row-level security policies of every table of a schema.
 * Restrictive policies only narrow what permissive ones let through.
 */
export function readTablePolicies(url: string, schema: string): Promise<TablePolicy[]> {
  return useDatabase(
    url,
    (sql) =>
      sql<TablePolicy[]>`
        select tablename as table, policyname as name, cmd as command, qual as using, with_check as "withCheck"
        from pg_policies where schemaname = ${schema} and permissive = 'PERMISSIVE'`,
  );
}

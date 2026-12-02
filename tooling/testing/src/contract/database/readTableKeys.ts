import { useDatabase } from "../../postgres/useDatabase.ts";
import type { TableKey } from "./interfaces/TableKey.ts";

/**
 * The primary keys, unique constraints and unique indexes (kind `unique`)
 * or the foreign keys (kind `foreign`) of every table of a schema, with
 * their columns in order.
 */
export function readTableKeys(url: string, schema: string, kind: "unique" | "foreign"): Promise<TableKey[]> {
  return useDatabase(url, (sql) =>
    kind === "unique"
      ? sql<TableKey[]>`
          select c.relname as table, i.relname as name,
            array(
              select a.attname::text from unnest(x.indkey) with ordinality as k(attnum, position)
              join pg_attribute a on a.attrelid = c.oid and a.attnum = k.attnum
              order by k.position
            ) as columns
          from pg_index x
          join pg_class c on c.oid = x.indrelid
          join pg_class i on i.oid = x.indexrelid
          join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = ${schema} and (x.indisprimary or x.indisunique)`
      : sql<TableKey[]>`
          select c.relname as table, k.conname as name, r.relname as "referencedTable",
            array(
              select a.attname::text from unnest(k.conkey) with ordinality as u(attnum, position)
              join pg_attribute a on a.attrelid = k.conrelid and a.attnum = u.attnum
              order by u.position
            ) as columns,
            array(
              select a.attname::text from unnest(k.confkey) with ordinality as u(attnum, position)
              join pg_attribute a on a.attrelid = k.confrelid and a.attnum = u.attnum
              order by u.position
            ) as "referencedColumns"
          from pg_constraint k
          join pg_class c on c.oid = k.conrelid
          join pg_class r on r.oid = k.confrelid
          join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = ${schema} and k.contype = 'f'`,
  );
}

import { useDatabase } from "./useDatabase.ts";
import type { ITableKey } from "../interfaces/ITableKey.ts";

/**
 * The primary keys, unique constraints and unique indexes (kind `unique`)
 * or the foreign keys (kind `foreign`) of every table of a schema, with
 * their key columns in order: an expression is `(expression)`, `INCLUDE`
 * columns are left out, and a referenced table of another schema is
 * schema-qualified.
 *
 * @param url - The connection URL of the PostgreSQL database to inspect.
 * @param schema - The schema whose tables are read.
 * @param kind - `unique` for primary keys and unique constraints and indexes, `foreign` for foreign keys.
 * @returns One entry per key with its table, name and columns.
 */
export function readTableKeys(url: string, schema: string, kind: "unique" | "foreign"): Promise<ITableKey[]> {
  return useDatabase(url, (sql) =>
    kind === "unique"
      ? sql<ITableKey[]>`
          select c.relname as table, i.relname as name,
            array(
              select coalesce(a.attname::text, '(expression)')
              from unnest(x.indkey) with ordinality as k(attnum, position)
              left join pg_attribute a on a.attrelid = c.oid and a.attnum = k.attnum and k.attnum <> 0
              where k.position <= x.indnkeyatts
              order by k.position
            ) as columns
          from pg_index x
          join pg_class c on c.oid = x.indrelid
          join pg_class i on i.oid = x.indexrelid
          join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = ${schema} and (x.indisprimary or x.indisunique)`
      : sql<ITableKey[]>`
          select c.relname as table, k.conname as name,
            case when rn.nspname = n.nspname then r.relname else rn.nspname || '.' || r.relname end as "referencedTable",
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
          join pg_namespace rn on rn.oid = r.relnamespace
          join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = ${schema} and k.contype = 'f'`,
  );
}

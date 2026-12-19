import type { IPseudonymTables } from "../interfaces/IPseudonymTables.ts";
import type { ITableNames } from "../interfaces/ITableNames.ts";

/**
 * The table names of tables whose names `tableNamesOf` has checked.
 *
 * @param tables - The schema and prefix, already checked.
 * @returns The quoted, schema-qualified table names.
 */
export function namesOf(tables: IPseudonymTables): ITableNames {
  const prefix = tables.prefix ?? "pseudonym";
  const nameOf = (table: string): string => `"${tables.schema}"."${prefix}_${table}"`;
  return {
    mapping: nameOf("mapping"),
    key: nameOf("key"),
    reidentification: nameOf("reidentification"),
    erasure: nameOf("erasure"),
    tenantKey: nameOf("tenant_key"),
    lockScope: `${tables.schema}.${prefix}`,
  };
}

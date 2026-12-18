import type { PseudonymTables } from "../interfaces/PseudonymTables.ts";
import type { TableNames } from "../interfaces/TableNames.ts";

/** The table names of tables whose names `tableNamesOf` has checked. */
export function namesOf(tables: PseudonymTables): TableNames {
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

import { ok } from "node:assert/strict";
import type { IContractDatabase } from "../interfaces/IContractDatabase.ts";
import type { ITableSecurity } from "../interfaces/ITableSecurity.ts";
import { readTableSecurity } from "./readTableSecurity.ts";

/**
 * The tenant tables of the service's schema: every table but the declared
 * global ones. Fails when the schema has no tables or a declared global
 * table does not exist, so the list cannot go stale.
 *
 * @param database - The database's URL, the service's schema and the tables it declares global.
 * @returns The security settings of every tenant table.
 */
export async function tenantTablesOf(database: IContractDatabase): Promise<ITableSecurity[]> {
  const tables = await readTableSecurity(database.url, database.schema);
  ok(tables.length > 0, `The schema ${database.schema} has no tables.`);
  const names = new Set(tables.map((table) => table.name));
  const missing = database.globalTables.filter((name) => !names.has(name));
  ok(missing.length === 0, `Declared global tables do not exist: ${missing.join(", ")}`);
  const global = new Set(database.globalTables);
  return tables.filter((table) => !global.has(table.name));
}

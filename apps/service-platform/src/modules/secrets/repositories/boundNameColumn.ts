import { type SQL, sql } from "drizzle-orm";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * The name of a bound secret: of the internal store, or of a source.
 *
 * @returns The expression.
 */
export function boundNameColumn(): SQL<string> {
  return sql<string>`coalesce(${secretsSecret.name}, ${secretsBinding.entryName})`;
}

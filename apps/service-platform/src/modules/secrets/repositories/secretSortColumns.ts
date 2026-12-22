import { sql, type SQL } from "drizzle-orm";
import type { ISecretSortField } from "../interfaces/ISecretSortField.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * The columns behind the sort fields of secrets.
 *
 * @returns One SQL expression per sort field.
 */
export function secretSortColumns(): Readonly<Record<ISecretSortField, SQL>> {
  return {
    name: sql`${secretsSecret.name}`,
    createdAt: sql`date_trunc('milliseconds', ${secretsSecret.createdAt})`,
    updatedAt: sql`date_trunc('milliseconds', ${secretsSecret.updatedAt})`,
    id: sql`${secretsSecret.id}::text`,
  };
}

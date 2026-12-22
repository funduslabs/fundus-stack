import { sql, type SQL } from "drizzle-orm";
import type { ISecretFolderSortField } from "../interfaces/ISecretFolderSortField.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";

/**
 * The columns behind the sort fields of folders.
 *
 * @returns One SQL expression per sort field.
 */
export function secretFolderSortColumns(): Readonly<Record<ISecretFolderSortField, SQL>> {
  return {
    path: sql`${secretsFolder.path}`,
    createdAt: sql`date_trunc('milliseconds', ${secretsFolder.createdAt})`,
    id: sql`${secretsFolder.id}::text`,
  };
}

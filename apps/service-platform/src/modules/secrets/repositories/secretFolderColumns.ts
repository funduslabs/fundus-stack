import { getTableColumns } from "drizzle-orm";
import type { ISecretFolderColumns } from "../interfaces/ISecretFolderColumns.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSource } from "../tables/secretsSource.ts";

/**
 * The columns every read of a folder selects, with the name of the source
 * that backs it, which the query joins.
 *
 * @returns The columns by their names in `ISecretFolder`.
 */
export function secretFolderColumns(): ISecretFolderColumns {
  return { ...getTableColumns(secretsFolder), sourceName: secretsSource.name };
}

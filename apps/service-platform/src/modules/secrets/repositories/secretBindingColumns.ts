import { getTableColumns } from "drizzle-orm";
import type { ISecretBindingColumns } from "../interfaces/ISecretBindingColumns.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * The columns every read of a binding selects, with the place of the
 * secret, which the query joins.
 *
 * @returns The columns by their names in `ISecretBinding`.
 */
export function secretBindingColumns(): ISecretBindingColumns {
  return {
    ...getTableColumns(secretsBinding),
    folderPath: secretsFolder.path,
    name: secretsSecret.name,
  };
}

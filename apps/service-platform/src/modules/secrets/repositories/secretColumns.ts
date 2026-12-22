import { getTableColumns } from "drizzle-orm";
import type { ISecretColumns } from "../interfaces/ISecretColumns.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * The columns every read of a secret selects: all but the ciphertexts, with
 * the path of its folder, which the query joins.
 *
 * @returns The columns by their names in `ISecret`.
 */
export function secretColumns(): ISecretColumns {
  const { value: _value, dataKey: _dataKey, ...columns } = getTableColumns(secretsSecret);
  return { ...columns, folderPath: secretsFolder.path };
}

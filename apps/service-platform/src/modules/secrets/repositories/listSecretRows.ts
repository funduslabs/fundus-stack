import { and, eq, inArray, or } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import type { ISecretListQuery } from "../interfaces/ISecretListQuery.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";
import { containsText } from "./containsText.ts";
import { secretColumns } from "./secretColumns.ts";
import { secretFolderJoin } from "./secretFolderJoin.ts";
import { secretSortColumns } from "./secretSortColumns.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt", "updatedAt"] as const;

/**
 * Reads the secrets of the transaction's tenant that match the filters,
 * without their values, in the sort order, starting after the cursor
 * (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The ids the caller may see (all when `undefined`), the filters, sort order, cursor and page size.
 * @returns At most `limit` secrets.
 */
export async function listSecretRows(
  transaction: ITenantTransaction,
  input: ISecretListQuery,
): Promise<ISecret[]> {
  if (input.visibleIds?.length === 0) return [];
  const { after, orderBy } = sortConditionsOf(input, secretSortColumns(), TIMESTAMP_FIELDS);
  const { search } = input;
  return transaction.database
    .select(secretColumns())
    .from(secretsSecret)
    .innerJoin(secretsFolder, secretFolderJoin())
    .where(
      and(
        eq(secretsSecret.tenantId, transaction.tenantId),
        input.visibleIds === undefined ? undefined : inArray(secretsSecret.id, [...input.visibleIds]),
        input.folderId === undefined ? undefined : eq(secretsSecret.folderId, input.folderId),
        input.paths === undefined ? undefined : inArray(secretsFolder.path, [...input.paths]),
        input.names === undefined ? undefined : inArray(secretsSecret.name, [...input.names]),
        search === undefined
          ? undefined
          : or(containsText(secretsSecret.name, search), containsText(secretsFolder.path, search)),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

import { and, eq, inArray } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import type { ISecretFolderListQuery } from "../interfaces/ISecretFolderListQuery.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSource } from "../tables/secretsSource.ts";
import { containsText } from "./containsText.ts";
import { folderSourceJoin } from "./folderSourceJoin.ts";
import { secretFolderColumns } from "./secretFolderColumns.ts";
import { secretFolderSortColumns } from "./secretFolderSortColumns.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt"] as const;

/**
 * Reads the folders of the transaction's tenant that match the filters, in
 * the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The ids the caller may see (all when `undefined`), the filters, sort order, cursor and page size.
 * @returns At most `limit` folders.
 */
export async function listSecretFolderRows(
  transaction: ITenantTransaction,
  input: ISecretFolderListQuery,
): Promise<ISecretFolder[]> {
  if (input.visibleIds?.length === 0) return [];
  const { after, orderBy } = sortConditionsOf(input, secretFolderSortColumns(), TIMESTAMP_FIELDS);
  return transaction.database
    .select(secretFolderColumns())
    .from(secretsFolder)
    .leftJoin(secretsSource, folderSourceJoin())
    .where(
      and(
        eq(secretsFolder.tenantId, transaction.tenantId),
        input.visibleIds === undefined ? undefined : inArray(secretsFolder.id, [...input.visibleIds]),
        input.parentId === undefined ? undefined : eq(secretsFolder.parentId, input.parentId),
        input.paths === undefined ? undefined : inArray(secretsFolder.path, [...input.paths]),
        input.search === undefined ? undefined : containsText(secretsFolder.path, input.search),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

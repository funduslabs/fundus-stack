import { and, eq, getTableColumns, inArray, sql } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IListedGrant } from "../interfaces/IListedGrant.ts";
import type { ISecretFolderGrantListQuery } from "../interfaces/ISecretFolderGrantListQuery.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsFolderGrant } from "../tables/secretsFolderGrant.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt"] as const;

/**
 * Reads the rights given on the folders at these paths, in the sort order,
 * starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The paths, sort order, cursor and page size.
 * @returns At most `limit` grants, each with the path of its folder.
 */
export async function listSecretFolderGrantRows(
  transaction: ITenantTransaction,
  input: ISecretFolderGrantListQuery,
): Promise<IListedGrant[]> {
  const columns = {
    createdAt: sql`date_trunc('milliseconds', ${secretsFolderGrant.createdAt})`,
    id: sql`${secretsFolderGrant.id}::text`,
  };
  const { after, orderBy } = sortConditionsOf(input, columns, TIMESTAMP_FIELDS);
  return transaction.database
    .select({ ...getTableColumns(secretsFolderGrant), folderPath: secretsFolder.path })
    .from(secretsFolderGrant)
    .innerJoin(
      secretsFolder,
      and(
        eq(secretsFolder.tenantId, secretsFolderGrant.tenantId),
        eq(secretsFolder.id, secretsFolderGrant.folderId),
      ),
    )
    .where(
      and(
        eq(secretsFolderGrant.tenantId, transaction.tenantId),
        inArray(secretsFolder.path, [...input.paths]),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

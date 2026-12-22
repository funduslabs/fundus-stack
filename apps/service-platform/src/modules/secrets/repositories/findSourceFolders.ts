import { and, eq, inArray, isNotNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISourceFolder } from "../interfaces/ISourceFolder.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSource } from "../tables/secretsSource.ts";
import { folderSourceJoin } from "./folderSourceJoin.ts";
import { secretFolderColumns } from "./secretFolderColumns.ts";

/**
 * Of the folders at these paths, those that a source backs, each with its source.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param paths - The paths.
 * @returns The folders.
 */
export async function findSourceFolders(
  transaction: ITenantTransaction,
  paths: readonly string[],
): Promise<ISourceFolder[]> {
  const rows = await transaction.database
    .select({ folder: secretFolderColumns(), source: secretsSource })
    .from(secretsFolder)
    .innerJoin(secretsSource, folderSourceJoin())
    .where(
      and(
        eq(secretsFolder.tenantId, transaction.tenantId),
        inArray(secretsFolder.path, [...paths]),
        isNotNull(secretsFolder.sourceId),
      ),
    );
  return rows;
}

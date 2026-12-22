import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretFolderGrant } from "../interfaces/ISecretFolderGrant.ts";
import type { ISubjectKey } from "../interfaces/ISubjectKey.ts";
import { secretsFolderGrant } from "../tables/secretsFolderGrant.ts";

/**
 * Deletes every right a principal was given on folders of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The principal.
 * @returns The deleted grants.
 */
export async function deleteGrantRowsOfSubject(
  transaction: ITenantTransaction,
  input: ISubjectKey,
): Promise<ISecretFolderGrant[]> {
  return transaction.database
    .delete(secretsFolderGrant)
    .where(
      and(
        eq(secretsFolderGrant.tenantId, transaction.tenantId),
        eq(secretsFolderGrant.subjectType, input.subjectType),
        eq(secretsFolderGrant.subjectId, input.subjectId),
      ),
    )
    .returning();
}

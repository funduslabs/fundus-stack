import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFindServiceAccountIdsArgs } from "../interfaces/IFindServiceAccountIdsArgs.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Of the given ids, those of existing service accounts of the
 * transaction's tenant, in any status.
 */
export async function findServiceAccountIds(
  transaction: ITenantTransaction,
  input: IFindServiceAccountIdsArgs,
): Promise<string[]> {
  if (input.serviceAccountIds.length === 0) return [];
  const rows = await transaction.database
    .select({ id: directoryServiceAccount.id })
    .from(directoryServiceAccount)
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        inArray(directoryServiceAccount.id, [...input.serviceAccountIds]),
      ),
    );
  return rows.map((row) => row.id);
}

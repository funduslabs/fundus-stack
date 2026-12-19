import { and, eq } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import type { ILocalModuleListQuery } from "../interfaces/ILocalModuleListQuery.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";
import { localModuleSortColumns } from "./localModuleSortColumns.ts";

/**
 * Reads the local modules of one user of the transaction's tenant in the
 * sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The user, sort order, cursor and page size.
 * @returns At most `limit` local modules.
 */
export async function listLocalModuleRows(
  transaction: ITenantTransaction,
  input: ILocalModuleListQuery,
): Promise<ILocalModule[]> {
  const { after, orderBy } = sortConditionsOf(input, localModuleSortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(registryLocalModule)
    .where(
      and(
        eq(registryLocalModule.tenantId, transaction.tenantId),
        eq(registryLocalModule.userId, input.userId),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

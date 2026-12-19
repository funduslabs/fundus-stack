import { and, eq, inArray } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { ICustomerModuleListQuery } from "../interfaces/ICustomerModuleListQuery.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";
import { customerModuleSortColumns } from "./customerModuleSortColumns.ts";
import { isCustomerStatus } from "./isCustomerStatus.ts";

/**
 * Reads the customer modules of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The filters, sort order, cursor and page size.
 * @returns At most `limit` customer modules.
 */
export async function listCustomerModuleRows(
  transaction: ITenantTransaction,
  input: ICustomerModuleListQuery,
): Promise<ICustomerModule[]> {
  const { after, orderBy } = sortConditionsOf(input, customerModuleSortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(registryCustomerModule)
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(registryCustomerModule.status, input.statuses.filter(isCustomerStatus))
          : undefined,
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

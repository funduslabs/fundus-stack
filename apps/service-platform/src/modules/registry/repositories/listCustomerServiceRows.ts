import { and, eq, inArray } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { ICustomerServiceListQuery } from "../interfaces/ICustomerServiceListQuery.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";
import { customerServiceSortColumns } from "./customerServiceSortColumns.ts";
import { isCustomerStatus } from "./isCustomerStatus.ts";

/**
 * Reads the customer services of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The filters, sort order, cursor and page size.
 * @returns At most `limit` customer services.
 */
export async function listCustomerServiceRows(
  transaction: ITenantTransaction,
  input: ICustomerServiceListQuery,
): Promise<ICustomerService[]> {
  const { after, orderBy } = sortConditionsOf(input, customerServiceSortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(registryCustomerService)
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(registryCustomerService.status, input.statuses.filter(isCustomerStatus))
          : undefined,
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { ICustomerServiceListQuery } from "../interfaces/ICustomerServiceListQuery.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";
import { customerServiceSortColumns } from "./customerServiceSortColumns.ts";

/**
 * Reads the customer services of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listCustomerServiceRows(
  transaction: ITenantTransaction,
  input: ICustomerServiceListQuery,
): Promise<ICustomerService[]> {
  const columns = input.sort.map((field) => customerServiceSortColumns()[field.field] as SQL);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value:
              field.field === "createdAt"
                ? sql`${input.cursor?.[index]}::timestamptz`
                : input.cursor?.[index],
          })),
        );
  return transaction.database
    .select()
    .from(registryCustomerService)
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(registryCustomerService.status, input.statuses as ("active" | "disabled")[])
          : undefined,
        after,
      ),
    )
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
    .limit(input.limit);
}

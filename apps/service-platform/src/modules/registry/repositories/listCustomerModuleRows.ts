import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { ICustomerModuleListQuery } from "../interfaces/ICustomerModuleListQuery.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";
import { customerModuleSortColumns } from "./customerModuleSortColumns.ts";

/**
 * Reads the customer modules of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listCustomerModuleRows(
  transaction: ITenantTransaction,
  input: ICustomerModuleListQuery,
): Promise<ICustomerModule[]> {
  const columns = input.sort.map((field) => customerModuleSortColumns()[field.field] as SQL);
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
    .from(registryCustomerModule)
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(registryCustomerModule.status, input.statuses as ("active" | "disabled")[])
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

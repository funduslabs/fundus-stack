import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import type { LocalModuleListQuery } from "../interfaces/LocalModuleListQuery.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";
import { localModuleSortColumns } from "./localModuleSortColumns.ts";

/**
 * Reads the local modules of one user of the transaction's tenant in the
 * sort order, starting after the cursor (keyset pagination).
 */
export async function listLocalModuleRows(
  transaction: TenantTransaction,
  input: LocalModuleListQuery,
): Promise<LocalModule[]> {
  const columns = input.sort.map((field) => localModuleSortColumns[field.field] as SQL);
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
    .from(registryLocalModule)
    .where(
      and(
        eq(registryLocalModule.tenantId, transaction.tenantId),
        eq(registryLocalModule.userId, input.userId),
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

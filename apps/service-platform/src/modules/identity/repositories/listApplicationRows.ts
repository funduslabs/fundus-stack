import { and, asc, desc, eq, ilike, inArray, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { IApplicationListQuery } from "../interfaces/IApplicationListQuery.ts";
import type { IApplicationSortField } from "../interfaces/IApplicationSortField.ts";
import type { IApplicationStatus } from "../interfaces/IApplicationStatus.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";
import { applicationSortColumns } from "./applicationSortColumns.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["registeredAt", "lastUsedAt"] as const;

/**
 * Reads the applications of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listApplicationRows(
  transaction: ITenantTransaction,
  input: IApplicationListQuery,
): Promise<IApplication[]> {
  const columns = input.sort.map((field) => applicationSortColumns()[field.field as IApplicationSortField]);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value: TIMESTAMP_FIELDS.includes(field.field)
              ? sql`${input.cursor?.[index]}::timestamptz`
              : input.cursor?.[index],
          })),
        );
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  return transaction.database
    .select()
    .from(oauthApplication)
    .where(
      and(
        eq(oauthApplication.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(oauthApplication.status, input.statuses as IApplicationStatus[])
          : undefined,
        pattern === undefined ? undefined : ilike(oauthApplication.clientName, pattern),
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

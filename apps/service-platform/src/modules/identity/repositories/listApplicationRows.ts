import { and, asc, desc, eq, ilike, inArray, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationListQuery } from "../interfaces/ApplicationListQuery.ts";
import type { ApplicationSortField } from "../interfaces/ApplicationSortField.ts";
import type { ApplicationStatus } from "../interfaces/ApplicationStatus.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";
import { applicationSortColumns } from "./applicationSortColumns.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["registeredAt", "lastUsedAt"];

/**
 * Reads the applications of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listApplicationRows(
  transaction: TenantTransaction,
  input: ApplicationListQuery,
): Promise<Application[]> {
  const columns = input.sort.map((field) => applicationSortColumns[field.field as ApplicationSortField]);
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
          ? inArray(oauthApplication.status, input.statuses as ApplicationStatus[])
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

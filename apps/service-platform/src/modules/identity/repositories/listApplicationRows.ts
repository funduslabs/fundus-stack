import { and, eq, ilike, inArray } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { IApplicationListQuery } from "../interfaces/IApplicationListQuery.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";
import { applicationSortColumns } from "./applicationSortColumns.ts";
import { isApplicationStatus } from "./isApplicationStatus.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["registeredAt", "lastUsedAt"] as const;

/**
 * Reads the applications of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The status and name filters, the sort order, the cursor and the page size.
 * @returns At most one page of applications.
 */
export async function listApplicationRows(
  transaction: ITenantTransaction,
  input: IApplicationListQuery,
): Promise<IApplication[]> {
  const { after, orderBy } = sortConditionsOf(input, applicationSortColumns(), TIMESTAMP_FIELDS);
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  return transaction.database
    .select()
    .from(oauthApplication)
    .where(
      and(
        eq(oauthApplication.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(oauthApplication.status, input.statuses.filter(isApplicationStatus))
          : undefined,
        pattern === undefined ? undefined : ilike(oauthApplication.clientName, pattern),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

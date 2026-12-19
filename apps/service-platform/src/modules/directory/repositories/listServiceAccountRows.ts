import { and, eq, gt, ilike, inArray, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IServiceAccountListQuery } from "../interfaces/IServiceAccountListQuery.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";
import { serviceAccountSortColumns } from "./serviceAccountSortColumns.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt"] as const;

/**
 * Reads the visible service accounts of the transaction's tenant that
 * match the filters, in the sort order, starting after the cursor (keyset
 * pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The ids the caller may see (all when `undefined`), the filters, sort order, cursor, page size and current time.
 * @returns At most `limit` service accounts; empty when the caller sees none.
 */
export async function listServiceAccountRows(
  transaction: ITenantTransaction,
  input: IServiceAccountListQuery,
): Promise<IServiceAccount[]> {
  if (input.visibleIds?.length === 0) return [];
  const { after, orderBy } = sortConditionsOf(input, serviceAccountSortColumns(), TIMESTAMP_FIELDS);
  return transaction.database
    .select()
    .from(directoryServiceAccount)
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        input.visibleIds === undefined
          ? undefined
          : inArray(directoryServiceAccount.id, [...input.visibleIds]),
        statusCondition(input),
        input.ownerIds.length > 0 ? inArray(directoryServiceAccount.ownerId, [...input.ownerIds]) : undefined,
        searchCondition(input.search),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

/** `filter[status]` on the shown status: an expired account is `suspended`. */
function statusCondition(input: IServiceAccountListQuery): SQL | undefined {
  const wanted = new Set(input.statuses);
  if (wanted.size === 0 || (wanted.has("active") && wanted.has("suspended"))) return undefined;
  const table = directoryServiceAccount;
  const active = and(eq(table.status, "active"), or(isNull(table.expiresAt), gt(table.expiresAt, input.now)));
  if (wanted.has("active")) return active;
  if (wanted.has("suspended")) return or(eq(table.status, "suspended"), lte(table.expiresAt, input.now));
  return sql`false`;
}

/** `filter[search]`: text in the name or description. */
function searchCondition(search: string | undefined): SQL | undefined {
  if (search === undefined) return undefined;
  const pattern = `%${search.replace(/[\\%_]/gu, "\\$&")}%`;
  return or(
    ilike(directoryServiceAccount.name, pattern),
    ilike(directoryServiceAccount.description, pattern),
  );
}

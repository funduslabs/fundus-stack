import { and, asc, desc, eq, gt, ilike, inArray, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ServiceAccountListQuery } from "../interfaces/ServiceAccountListQuery.ts";
import type { ServiceAccountSortField } from "../interfaces/ServiceAccountSortField.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";
import { serviceAccountSortColumns } from "./serviceAccountSortColumns.ts";

/**
 * Reads the visible service accounts of the transaction's tenant that
 * match the filters, in the sort order, starting after the cursor (keyset
 * pagination).
 */
export async function listServiceAccountRows(
  transaction: TenantTransaction,
  input: ServiceAccountListQuery,
): Promise<ServiceAccount[]> {
  if (input.visibleIds.length === 0) return [];
  const columns = input.sort.map(
    (field) => serviceAccountSortColumns[field.field as ServiceAccountSortField],
  );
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
    .from(directoryServiceAccount)
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        inArray(directoryServiceAccount.id, [...input.visibleIds]),
        statusCondition(input),
        input.ownerIds.length > 0 ? inArray(directoryServiceAccount.ownerId, [...input.ownerIds]) : undefined,
        searchCondition(input.search),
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

/** `filter[status]` on the shown status: an expired account is `suspended`. */
function statusCondition(input: ServiceAccountListQuery): SQL | undefined {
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

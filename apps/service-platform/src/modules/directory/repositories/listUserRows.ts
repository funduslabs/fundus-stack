import { and, eq, ilike, inArray, isNull, or, type SQL } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserListQuery } from "../interfaces/IUserListQuery.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";
import { userSortColumns } from "./userSortColumns.ts";
import { isUserStatus } from "./isUserStatus.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt", "lastSignInAt"] as const;

/**
 * Reads the visible users of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The ids the caller may see (all when `undefined`), the filters, sort order, cursor and page size.
 * @returns At most `limit` users; empty when the caller sees none.
 */
export async function listUserRows(transaction: ITenantTransaction, input: IUserListQuery): Promise<IUser[]> {
  if (input.visibleIds?.length === 0) return [];
  const { after, orderBy } = sortConditionsOf(input, userSortColumns(), TIMESTAMP_FIELDS);
  return transaction.database
    .select()
    .from(directoryUser)
    .where(
      and(
        eq(directoryUser.tenantId, transaction.tenantId),
        input.visibleIds === undefined ? undefined : inArray(directoryUser.id, [...input.visibleIds]),
        ...filterConditions(input),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

/** The conditions of the `filter[…]` parameters. */
function filterConditions(input: IUserListQuery): (SQL | undefined)[] {
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  return [
    input.ids.length > 0 ? inArray(directoryUser.id, [...input.ids]) : undefined,
    input.statuses.length > 0
      ? inArray(directoryUser.status, input.statuses.filter(isUserStatus))
      : undefined,
    input.emails.length > 0 ? inArray(directoryUser.email, [...input.emails]) : undefined,
    input.externalIds.length > 0 ? inArray(directoryUser.externalId, [...input.externalIds]) : undefined,
    managedByCondition(input.managedBy),
    pattern === undefined
      ? undefined
      : or(ilike(directoryUser.displayName, pattern), ilike(directoryUser.email, pattern)),
  ];
}

/** `filter[managedBy]`: connector ids, and `null` for users managed in the platform. */
function managedByCondition(values: readonly string[]): SQL | undefined {
  if (values.length === 0) return undefined;
  const connectors = values.filter((value) => value !== "null");
  return or(
    values.includes("null") ? isNull(directoryUser.managedBy) : undefined,
    connectors.length > 0 ? inArray(directoryUser.managedBy, connectors) : undefined,
  );
}

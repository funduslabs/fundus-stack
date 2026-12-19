import { and, asc, desc, eq, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserListQuery } from "../interfaces/IUserListQuery.ts";
import type { IUserSortField } from "../interfaces/IUserSortField.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";
import { userSortColumns } from "./userSortColumns.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt", "lastSignInAt"] as const;

/**
 * Reads the visible users of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listUserRows(transaction: ITenantTransaction, input: IUserListQuery): Promise<IUser[]> {
  if (input.visibleIds.length === 0) return [];
  const columns = input.sort.map((field) => userSortColumns()[field.field as IUserSortField]);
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
  return transaction.database
    .select()
    .from(directoryUser)
    .where(
      and(
        eq(directoryUser.tenantId, transaction.tenantId),
        inArray(directoryUser.id, [...input.visibleIds]),
        ...filterConditions(input),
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

/** The conditions of the `filter[…]` parameters. */
function filterConditions(input: IUserListQuery): (SQL | undefined)[] {
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  return [
    input.ids.length > 0 ? inArray(directoryUser.id, [...input.ids]) : undefined,
    input.statuses.length > 0
      ? inArray(directoryUser.status, input.statuses as IUser["status"][])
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

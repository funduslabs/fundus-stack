import { and, asc, desc, eq, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamListQuery } from "../interfaces/ITeamListQuery.ts";
import type { ITeamSortField } from "../interfaces/ITeamSortField.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";
import { teamSortColumns } from "./teamSortColumns.ts";

/**
 * Reads the visible teams of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listTeamRows(transaction: ITenantTransaction, input: ITeamListQuery): Promise<ITeam[]> {
  if (input.visibleIds.length === 0) return [];
  const columns = input.sort.map((field) => teamSortColumns()[field.field as ITeamSortField]);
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
    .from(directoryTeam)
    .where(
      and(
        eq(directoryTeam.tenantId, transaction.tenantId),
        inArray(directoryTeam.id, [...input.visibleIds]),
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
function filterConditions(input: ITeamListQuery): (SQL | undefined)[] {
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  return [
    input.ids.length > 0 ? inArray(directoryTeam.id, [...input.ids]) : undefined,
    input.externalIds.length > 0 ? inArray(directoryTeam.externalId, [...input.externalIds]) : undefined,
    nullableCondition(directoryTeam.parentId, input.parents),
    nullableCondition(directoryTeam.managedBy, input.managedBy),
    pattern === undefined ? undefined : ilike(directoryTeam.name, pattern),
  ];
}

/** A filter on a nullable column: the values, and `null` for rows without one. */
function nullableCondition(
  column: typeof directoryTeam.parentId | typeof directoryTeam.managedBy,
  values: readonly string[],
): SQL | undefined {
  if (values.length === 0) return undefined;
  const others = values.filter((value) => value !== "null");
  return or(
    values.includes("null") ? isNull(column) : undefined,
    others.length > 0 ? inArray(column, others) : undefined,
  );
}

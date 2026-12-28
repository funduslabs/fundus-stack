import { and, eq, ilike, inArray, isNull, or, type SQL } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamListQuery } from "../interfaces/ITeamListQuery.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";
import { teamNameOrMemberCondition } from "./teamNameOrMemberCondition.ts";
import { teamSortColumns } from "./teamSortColumns.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt"] as const;

/**
 * Reads the visible teams of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The ids the caller may see (all when `undefined`), the filters, sort order, cursor and page size.
 * @returns At most `limit` teams; empty when the caller sees none.
 */
export async function listTeamRows(transaction: ITenantTransaction, input: ITeamListQuery): Promise<ITeam[]> {
  if (input.visibleIds?.length === 0) return [];
  const { after, orderBy } = sortConditionsOf(input, teamSortColumns(), TIMESTAMP_FIELDS);
  return transaction.database
    .select()
    .from(directoryTeam)
    .where(
      and(
        eq(directoryTeam.tenantId, transaction.tenantId),
        input.visibleIds === undefined ? undefined : inArray(directoryTeam.id, [...input.visibleIds]),
        ...filterConditions(transaction, input),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

/** The conditions of the `filter[…]` parameters. */
function filterConditions(transaction: ITenantTransaction, input: ITeamListQuery): (SQL | undefined)[] {
  return [
    input.ids.length > 0 ? inArray(directoryTeam.id, [...input.ids]) : undefined,
    input.externalIds.length > 0 ? inArray(directoryTeam.externalId, [...input.externalIds]) : undefined,
    nullableCondition(directoryTeam.parentId, input.parents),
    nullableCondition(directoryTeam.managedBy, input.managedBy),
    input.search === undefined ? undefined : ilike(directoryTeam.name, patternOf(input.search)),
    input.nameOrMember === undefined
      ? undefined
      : teamNameOrMemberCondition(transaction, patternOf(input.nameOrMember)),
  ];
}

/** The `ilike` pattern of a text anywhere in a value. */
function patternOf(text: string): string {
  return `%${text.replace(/[\\%_]/gu, "\\$&")}%`;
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

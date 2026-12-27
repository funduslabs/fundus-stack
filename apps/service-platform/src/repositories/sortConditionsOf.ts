import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import { asc, desc, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "./keysetCondition.ts";
import type { ISortConditions } from "../interfaces/ISortConditions.ts";

/**
 * The keyset condition (rows after the cursor) and the `ORDER BY` of a
 * list request over the given sort expressions; the cursor values of
 * `timestampFields` are timestamps. A sort field without an expression is
 * left out.
 *
 * @param request - The list request with its sort fields and cursor.
 * @param columns - The SQL expression of each sortable field, by field name.
 * @param timestampFields - The fields whose cursor values are cast to `timestamptz`.
 * @returns The condition for rows after the cursor (absent without one) and the order.
 */
export function sortConditionsOf(
  request: IListRowsRequest,
  columns: Readonly<Record<string, SQL>>,
  timestampFields: readonly string[],
): ISortConditions {
  const sorted = request.sort.flatMap((field, index) => {
    const column = columns[field.field];
    return column === undefined ? [] : [{ field, column, index }];
  });
  const { cursor } = request;
  const after =
    cursor === undefined
      ? undefined
      : keysetCondition(
          sorted.map(({ field, column, index }) => ({
            column,
            direction: field.direction,
            value: timestampFields.includes(field.field) ? sql`${cursor[index]}::timestamptz` : cursor[index],
          })),
        );
  const orderBy = sorted.map(({ field, column }) => (field.direction === "ascending" ? asc : desc)(column));
  return { after, orderBy };
}

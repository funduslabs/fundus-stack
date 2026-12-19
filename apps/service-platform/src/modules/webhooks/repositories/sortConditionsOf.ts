import type { IListRowsRequest } from "@fundusstack/server";
import { asc, desc, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ISortConditions } from "../interfaces/ISortConditions.ts";

/**
 * The keyset condition (rows after the cursor) and the `ORDER BY` of a
 * list request over the given sort expressions; `createdAt` cursor values
 * are timestamps.
 */
export function sortConditionsOf(
  request: IListRowsRequest,
  columns: Readonly<Record<string, SQL>>,
): ISortConditions {
  const expressions = request.sort.map((field) => columns[field.field] as SQL);
  const after =
    request.cursor === undefined
      ? undefined
      : keysetCondition(
          request.sort.map((field, index) => ({
            column: expressions[index] as SQL,
            direction: field.direction,
            value:
              field.field === "createdAt"
                ? sql`${request.cursor?.[index]}::timestamptz`
                : request.cursor?.[index],
          })),
        );
  const orderBy = request.sort.map((field, index) =>
    (field.direction === "ascending" ? asc : desc)(expressions[index] as SQL),
  );
  return { after, orderBy };
}

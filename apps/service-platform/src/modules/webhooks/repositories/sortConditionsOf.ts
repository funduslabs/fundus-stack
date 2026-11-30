import { asc, desc, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/index.ts";
import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { SortConditions } from "../interfaces/SortConditions.ts";

/**
 * The keyset condition (rows after the cursor) and the `ORDER BY` of a
 * list request over the given sort expressions; `createdAt` cursor values
 * are timestamps.
 */
export function sortConditionsOf(
  request: ListRowsRequest,
  columns: Readonly<Record<string, SQL>>,
): SortConditions {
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

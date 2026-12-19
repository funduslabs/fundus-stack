import { and, eq, gt, lt, or, type SQL } from "drizzle-orm";
import type { IKeysetField } from "../interfaces/IKeysetField.ts";

/**
 * The condition of keyset pagination: rows that come after the cursor in
 * the order of the fields (the last field must be unique, e.g. the id).
 * For `(a, b)` that is `a > va or (a = va and b > vb)`, with `<` for
 * descending fields.
 *
 * @param fields - The columns of the order with the cursor's value and direction of each.
 * @returns The condition, or `undefined` when there are no fields.
 */
export function keysetCondition(fields: readonly IKeysetField[]): SQL | undefined {
  const alternatives = fields.map((field, index) =>
    and(
      ...fields.slice(0, index).map((earlier) => eq(earlier.column, earlier.value)),
      field.direction === "ascending" ? gt(field.column, field.value) : lt(field.column, field.value),
    ),
  );
  return or(...alternatives);
}

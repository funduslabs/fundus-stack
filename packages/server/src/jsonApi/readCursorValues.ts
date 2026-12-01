import { FundusError } from "@fundusstack/core";
import type { CursorValuesInput } from "./interfaces/CursorValuesInput.ts";
import type { SortField } from "./interfaces/SortField.ts";

/**
 * The values of a decoded cursor for the sort fields of the request. A
 * cursor of another sort order, or with a timestamp that is none, is `400`.
 */
export function readCursorValues(sort: readonly SortField[], input: CursorValuesInput): string[] {
  if (input.values.length !== sort.length) throw invalidCursor(input.parameter);
  return sort.map((field, index) => {
    const value = input.values[index];
    if (typeof value !== "string") throw invalidCursor(input.parameter);
    if (input.timestampFields.includes(field.field) && !isTimestamp(value))
      throw invalidCursor(input.parameter);
    return value;
  });
}

/** Whether a cursor value is a timestamp, or `-infinity` for a row without one. */
function isTimestamp(value: string): boolean {
  return value === "-infinity" || !Number.isNaN(Date.parse(value));
}

/** The `400` of a cursor that does not fit the request. */
function invalidCursor(parameter: string): FundusError {
  return new FundusError("invalid_request", `${parameter} does not fit this sort order.`, {
    status: 400,
    details: { source: { parameter } },
  });
}

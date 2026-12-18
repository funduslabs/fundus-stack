import { err, type IResult, ok } from "@fundusstack/core";
import type { CursorValuesInput } from "../interfaces/CursorValuesInput.ts";
import type { RequestError } from "../interfaces/RequestError.ts";
import type { SortField } from "../interfaces/SortField.ts";

/**
 * The values of a decoded cursor for the sort fields of the request. A
 * cursor of another sort order, or with a timestamp that is none, is `400`.
 */
export function readCursorValues(
  sort: readonly SortField[],
  input: CursorValuesInput,
): IResult<string[], RequestError> {
  if (input.values.length !== sort.length) return err(invalidCursor(input.parameter));
  const values = input.values.filter((value) => typeof value === "string");
  if (values.length !== sort.length) return err(invalidCursor(input.parameter));
  const fits = sort.every(
    (field, index) => !input.timestampFields.includes(field.field) || isTimestamp(values[index] ?? ""),
  );
  return fits ? ok(values) : err(invalidCursor(input.parameter));
}

/** Whether a cursor value is a timestamp, or `-infinity` for a row without one. */
function isTimestamp(value: string): boolean {
  return value === "-infinity" || !Number.isNaN(Date.parse(value));
}

/** The `400` of a cursor that does not fit the request. */
function invalidCursor(parameter: string): RequestError {
  return {
    code: "invalid_request",
    detail: `${parameter} does not fit this sort order.`,
    source: { parameter },
  };
}

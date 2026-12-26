import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IReadCursorValuesArgs } from "../interfaces/IReadCursorValuesArgs.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { ISortField } from "../interfaces/ISortField.ts";

/**
 * The values of a decoded cursor for the sort fields of the request. A
 * cursor of another sort order, or with a timestamp that is none, is `400`.
 *
 * @param sort - The sort fields of the request.
 * @param input - The decoded cursor and the name of the query parameter it came from.
 * @returns One value per sort field and then the id, or `invalid_request` (`400`) when the cursor does not fit.
 */
export function readCursorValues(
  sort: readonly ISortField[],
  input: IReadCursorValuesArgs,
): IResult<string[], IRequestError> {
  if (input.values.length !== sort.length) return err(invalidCursor(input.parameter));
  const values = input.values.filter((value) => typeof value === "string");
  if (values.length !== sort.length) return err(invalidCursor(input.parameter));
  const isFitting = sort.every(
    (field, index) => !input.timestampFields.includes(field.field) || isTimestamp(values[index] ?? ""),
  );
  return isFitting ? ok(values) : err(invalidCursor(input.parameter));
}

/** Whether a cursor value is a timestamp, or `-infinity` for a row without one. */
function isTimestamp(value: string): boolean {
  return value === "-infinity" || !Number.isNaN(Date.parse(value));
}

/** The `400` of a cursor that does not fit the request. */
function invalidCursor(parameter: string): IRequestError {
  return {
    code: "invalid_request",
    detail: `${parameter} does not fit this sort order.`,
    source: { parameter },
  };
}

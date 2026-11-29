import { FundusError } from "@fundusstack/core";
import type { SortField } from "../../../http/jsonApi/interfaces/SortField.ts";
import type { TenantCursorInput } from "../interfaces/TenantCursorInput.ts";

/**
 * The values of a decoded cursor for the sort fields of the request. A
 * cursor of another sort order, or with a timestamp that is none, is `400`.
 */
export function readTenantCursor(sort: readonly SortField[], input: TenantCursorInput): string[] {
  if (input.values.length !== sort.length) throw invalidCursor(input.parameter);
  return sort.map((field, index) => {
    const value = input.values[index];
    if (typeof value !== "string") throw invalidCursor(input.parameter);
    if (field.field === "createdAt" && Number.isNaN(Date.parse(value))) throw invalidCursor(input.parameter);
    return value;
  });
}

/** The `400` of a cursor that does not fit the request. */
function invalidCursor(parameter: string): FundusError {
  return new FundusError("invalid_request", `${parameter} does not fit this sort order.`, {
    status: 400,
    details: { source: { parameter } },
  });
}

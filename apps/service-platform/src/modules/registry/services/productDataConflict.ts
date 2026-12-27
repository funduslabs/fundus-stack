import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` of a change of a product's data that is not possible now, about one attribute.
 *
 * @param message - Why the change is not possible, the error's `detail`.
 * @param attribute - The attribute the error points at; `dataStatus` unless given.
 * @returns The `conflict` error.
 */
export function productDataConflict(
  message: string,
  attribute: "isEnabled" | "dataStatus" = "dataStatus",
): IRequestError {
  return { code: "conflict", detail: message, source: { pointer: `/data/attributes/${attribute}` } };
}

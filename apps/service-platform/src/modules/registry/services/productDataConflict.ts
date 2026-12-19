import type { IRequestError } from "@fundusstack/server";

/** The `409` of a change of a product's data that is not possible now, about one attribute. */
export function productDataConflict(
  message: string,
  attribute: "isEnabled" | "dataStatus" = "dataStatus",
): IRequestError {
  return { code: "conflict", detail: message, source: { pointer: `/data/attributes/${attribute}` } };
}

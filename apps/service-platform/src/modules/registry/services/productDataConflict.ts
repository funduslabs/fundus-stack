import type { RequestError } from "@fundusstack/server";

/** The `409` of a change of a product's data that is not possible now, about one attribute. */
export function productDataConflict(
  message: string,
  attribute: "enabled" | "dataStatus" = "dataStatus",
): RequestError {
  return { code: "conflict", detail: message, source: { pointer: `/data/attributes/${attribute}` } };
}

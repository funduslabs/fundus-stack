import { FundusError } from "@fundusstack/core";

/** The `409` of a change of a product's data that is not possible now, about one attribute. */
export function productDataConflict(
  message: string,
  attribute: "enabled" | "dataStatus" = "dataStatus",
): FundusError {
  return new FundusError("conflict", message, {
    status: 409,
    details: { source: { pointer: `/data/attributes/${attribute}` } },
  });
}

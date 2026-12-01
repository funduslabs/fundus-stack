import { FundusError } from "@fundusstack/core";

/**
 * The `403` of a product call the organization or the caller may not make
 * (`product_not_licensed`, `permission_missing`).
 */
export function productCallError(
  code: "product_not_licensed" | "permission_missing",
  detail: string,
): FundusError {
  return new FundusError(code, detail, { status: 403 });
}

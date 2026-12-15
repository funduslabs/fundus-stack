import { FundusError } from "@fundusstack/core";

/**
 * The `403` of a product call the caller may not make (`permission_missing`).
 */
export function productCallError(code: "permission_missing", detail: string): FundusError {
  return new FundusError(code, detail, { status: 403 });
}

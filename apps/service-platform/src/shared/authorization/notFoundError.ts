import { FundusError } from "@fundusstack/core";

/**
 * The `404` of a resource that is missing or that the principal may not
 * use; both look the same, so nothing is revealed (ADR G-0011 §7.4.7).
 */
export function notFoundError(description: string): FundusError {
  return new FundusError("not_found", `${description} does not exist.`, { status: 404 });
}

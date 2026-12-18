import type { RequestError } from "@fundusstack/server";

/**
 * The `403` of a change that would confer or touch a permission the caller
 * does not hold (no escalation, ADR G-0012 §6.6).
 */
export function permissionNotHeldError(detail: string): RequestError {
  return { code: "permission_not_held", detail };
}

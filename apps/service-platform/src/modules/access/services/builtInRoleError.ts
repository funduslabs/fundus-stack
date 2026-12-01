import { FundusError } from "@fundusstack/core";

/**
 * The `409` `built_in_role` of a change a built-in role does not allow.
 */
export function builtInRoleError(detail: string, pointer: string): FundusError {
  return new FundusError("built_in_role", detail, { status: 409, details: { source: { pointer } } });
}

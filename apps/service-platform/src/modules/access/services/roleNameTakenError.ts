import { FundusError } from "@fundusstack/core";

/**
 * The `409` `role_name_taken` of a name another role of the organization has.
 */
export function roleNameTakenError(): FundusError {
  return new FundusError("role_name_taken", "Another role of the organization has this name.", {
    status: 409,
    details: { source: { pointer: "/data/attributes/name" } },
  });
}

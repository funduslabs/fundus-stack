import { FundusError } from "@fundusstack/core";

/**
 * The `403` of a request whose principal does not hold the permission the
 * operation needs (`x-fundus-permission`) in the caller's own tenant. Only a
 * resource that does not exist, or one of another tenant, looks missing.
 */
export function permissionMissingError(): FundusError {
  return new FundusError("permission_missing", "You do not hold the permission this needs.", { status: 403 });
}

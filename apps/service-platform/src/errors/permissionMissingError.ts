import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `403` of a request whose principal does not hold the permission the
 * operation needs (`x-fundus-permission`) in the caller's own tenant. Only a
 * resource that does not exist, or one of another tenant, looks missing.
 *
 * @returns The `permission_missing` request error.
 */
export function permissionMissingError(): IRequestError {
  return { code: "permission_missing", detail: "You do not hold the permission this needs." };
}

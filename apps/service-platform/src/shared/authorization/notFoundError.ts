import { FundusError } from "@fundusstack/core";

/**
 * The `404` of a resource that does not exist, or that belongs to another
 * organization or user; all look the same, so nothing is revealed. A failed
 * permission check on a resource of the caller's tenant is `403`
 * (`permissionMissingError`).
 */
export function notFoundError(description: string): FundusError {
  return new FundusError("not_found", `${description} does not exist.`, { status: 404 });
}

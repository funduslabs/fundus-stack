import type { RequestError } from "@fundusstack/server";

/**
 * The `404` of a resource that does not exist, or that belongs to another
 * organization or user; all look the same, so nothing is revealed. A failed
 * permission check on a resource of the caller's tenant is `403`
 * (`permissionMissingError`).
 */
export function notFoundError(description: string): RequestError {
  return { code: "not_found", detail: `${description} does not exist.` };
}

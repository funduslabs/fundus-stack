import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `404` of a resource that does not exist, or that belongs to another
 * organization or user; all look the same, so nothing is revealed. A failed
 * permission check on a resource of the caller's tenant is `403`
 * (`permissionMissingError`).
 *
 * @param description - What does not exist, e.g. "The user"; the detail appends "does not exist."
 * @returns The `not_found` request error.
 */
export function notFoundError(description: string): IRequestError {
  return { code: "not_found", detail: `${description} does not exist.` };
}

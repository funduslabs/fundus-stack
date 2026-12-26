import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `404` of `/auth/me` for a principal that is no user of the tenant.
 *
 * @returns The error.
 */
export function notMeError(): IRequestError {
  return { code: "not_found", detail: "The caller is no user." };
}

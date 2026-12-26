import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `403` of a change that would confer or touch a permission the caller
 * does not hold: nobody can grant more than they hold themselves.
 *
 * @param detail - Which permission the caller lacks, sent as the detail.
 * @returns The `permission_not_held` request error.
 */
export function permissionNotHeldError(detail: string): IRequestError {
  return { code: "permission_not_held", detail };
}

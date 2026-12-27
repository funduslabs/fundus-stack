import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `role_name_taken` of a name another role of the organization has.
 *
 * @returns The error.
 */
export function roleNameTakenError(): IRequestError {
  return {
    code: "role_name_taken",
    detail: "Another role of the organization has this name.",
    source: { pointer: "/data/attributes/name" },
  };
}

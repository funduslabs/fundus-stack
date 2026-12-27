import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `already_member` of an address that already has a user in the
 * organization.
 *
 * @returns The error.
 */
export function alreadyMemberError(): IRequestError {
  return {
    code: "already_member",
    detail: "The address already has a user in the organization.",
    source: { pointer: "/data/attributes/email" },
  };
}

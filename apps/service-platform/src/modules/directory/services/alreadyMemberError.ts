import type { RequestError } from "@fundusstack/server";

/**
 * The `409` `already_member` of an address that already has a user in the
 * organization.
 *
 * @returns The error.
 */
export function alreadyMemberError(): RequestError {
  return {
    code: "already_member",
    detail: "The address already has a user in the organization.",
    source: { pointer: "/data/attributes/email" },
  };
}

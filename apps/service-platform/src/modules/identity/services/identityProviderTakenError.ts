import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` of an identity provider whose issuer and client id another
 * provider of the organization has.
 *
 * @returns The error, pointing at `clientId`.
 */
export function identityProviderTakenError(): IRequestError {
  return {
    code: "conflict",
    detail: "The organization has an identity provider with this issuer and client id.",
    source: { pointer: "/data/attributes/clientId" },
  };
}

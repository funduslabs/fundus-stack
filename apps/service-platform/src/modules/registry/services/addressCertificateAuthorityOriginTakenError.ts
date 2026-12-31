import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `conflict` of an origin that has an entry in the
 * tenant, whichever service registered it. It does not name that service.
 *
 * @returns The error, pointing at the `origin` attribute.
 */
export function addressCertificateAuthorityOriginTakenError(): IRequestError {
  return {
    code: "conflict",
    detail: "This origin is already registered.",
    source: { pointer: "/data/attributes/origin" },
  };
}

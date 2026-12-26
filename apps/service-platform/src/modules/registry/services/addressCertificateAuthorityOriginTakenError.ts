import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `conflict` of an origin that has a certificate authority in the
 * tenant, whichever service registered it. It does not name that service.
 *
 * @returns The error, pointing at the `origin` attribute.
 */
export function addressCertificateAuthorityOriginTakenError(): IRequestError {
  return {
    code: "conflict",
    detail: "A certificate authority is already registered for this origin.",
    source: { pointer: "/data/attributes/origin" },
  };
}

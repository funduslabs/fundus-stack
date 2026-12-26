import { X509Certificate } from "node:crypto";
import type { IJsonApiResource } from "@fundusstack/server-sdk/http";

/**
 * Turns the certificate of a tenant's authority into its
 * `certificate-authorities` resource: the PEM, its subject, its SHA-256
 * fingerprint and how long it is valid. The private key is no part of it.
 *
 * @param tenantId - The tenant that owns the authority, used as the resource id.
 * @param certificate - The PEM certificate of the authority.
 * @returns The JSON:API resource of the authority.
 */
export function toCertificateAuthorityResource(tenantId: string, certificate: string): IJsonApiResource {
  const parsed = new X509Certificate(certificate);
  return {
    type: "certificate-authorities",
    id: tenantId,
    attributes: {
      certificate,
      subject: parsed.subject,
      fingerprintSha256: parsed.fingerprint256,
      validFrom: new Date(parsed.validFrom).toISOString(),
      validUntil: new Date(parsed.validTo).toISOString(),
    },
    links: { self: "/api/platform/v1/organization/certificate-authority" },
  };
}

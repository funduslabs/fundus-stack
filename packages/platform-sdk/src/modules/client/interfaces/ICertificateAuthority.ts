import type { components } from "../../../generated/v1.ts";

/**
 * The certificate of the organisation's own authority (`certificate-authorities`):
 * the servers of its customer services and customer modules trust it for the
 * gateway's client certificates. It never holds the private key.
 */
export type ICertificateAuthority = { readonly id: string } & Readonly<
  components["schemas"]["CertificateAuthoritiesAttributes"]
>;

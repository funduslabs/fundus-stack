import type { ICertificateAuthority } from "./ICertificateAuthority.ts";
import type { ICertificateUsage } from "./ICertificateUsage.ts";

/** The arguments of `issueCertificate`. */
export interface IIssueCertificateArgs {
  /** The authority that signs the certificate. */
  readonly authority: ICertificateAuthority;
  /** The common name of the owner, e.g. `service-gateway`. */
  readonly commonName: string;
  /** What the certificate may be used for; at least one. */
  readonly usages: readonly ICertificateUsage[];
  /** The host names a server certificate is valid for. */
  readonly dnsNames?: readonly string[];
  /** The IP addresses a server certificate is valid for. */
  readonly ipAddresses?: readonly string[];
  /** URIs that name the owner, e.g. `urn:fundus:service:service-gateway`. */
  readonly uris?: readonly string[];
  /** How long the certificate is valid, in milliseconds. */
  readonly validForMs: number;
  /** The time the certificate is valid from; now when absent. */
  readonly now?: Date;
}

import type { ClientCertificate } from "./ClientCertificate.ts";

/**
 * What a client assertion for the Entra token endpoint is made of.
 */
export interface ClientAssertionInput {
  /** The certificate that signs it. */
  readonly certificate: ClientCertificate;
  /** The client id (issuer and subject). */
  readonly clientId: string;
  /** The token endpoint (audience). */
  readonly tokenEndpoint: string;
}

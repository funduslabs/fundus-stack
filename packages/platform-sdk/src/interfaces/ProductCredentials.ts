import type { CredentialTransport } from "./CredentialTransport.ts";

/**
 * The product credentials of one product (client credentials grant,
 * ADR G-0012 §5.2): one cached token per tenant, renewed before it expires.
 * Create it once per process and share it.
 */
export interface ProductCredentials {
  /** The transport for background work in one tenant. */
  readonly forTenant: (tenantId: string) => CredentialTransport;
}

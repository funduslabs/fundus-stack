import type { PlatformCredential } from "./PlatformCredential.ts";

/**
 * Where a client's credential comes from, chosen when the client is created
 * (ADR G-0012 §11.3): the forwarded JWT of the current request
 * (`forwardedJwt`) or a product credential of one tenant
 * (`createProductCredentials(…).forTenant(tenantId)`).
 */
export interface PlatformTransport {
  /** The credential for the next request. */
  readonly credential: () => Promise<PlatformCredential>;
  /**
   * Drops a credential the platform answered `401` to, so the next
   * `credential()` gets a new one; the request is then sent once more.
   * Absent for credentials that cannot be renewed.
   */
  readonly renew?: (rejected: PlatformCredential) => void;
}

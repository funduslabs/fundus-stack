import type { FetchFunction } from "@fundusstack/api-client";
import type { ClientTransport } from "./ClientTransport.ts";

/** How to create a platform client (`createPlatformClient`). */
export interface PlatformClientInput {
  /**
   * The platform's base URL (`https://example.com`). Requests go to the
   * origin of the credential's tenant issuer, which must be this host or
   * one of its subdomains.
   */
  readonly platformUrl: string;
  /**
   * The platform's address inside the installation
   * (`https://<platform.internalAddress>`, e.g. `https://fundus-platform:3000`).
   * With it every request of a server transport goes there instead of the
   * tenant's public address; the platform takes the tenant from the JWT.
   * It must be `https`, and `fetch` must present the service's client
   * certificate of the internal authority (`createMtlsFetch` of
   * `@fundusstack/mtls`).
   */
  readonly internalUrl?: string;
  /** Where the credential comes from: `serviceCredentials.exchange(…)` or `serviceCredentials.forTenant(…)`. */
  readonly transport: ClientTransport;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: FetchFunction;
}

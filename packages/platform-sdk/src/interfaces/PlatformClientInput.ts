import type { FetchFunction } from "./FetchFunction.ts";
import type { PlatformTransport } from "./PlatformTransport.ts";

/** How to create a platform client (`createPlatformClient`). */
export interface PlatformClientInput {
  /**
   * The platform's base URL (`https://example.com`). Requests go to the
   * origin of the credential's tenant issuer, which must be this host or
   * one of its subdomains.
   */
  readonly platformUrl: string;
  /** Where the credential comes from: `forwardedJwt(…)` or `productCredentials.forTenant(…)`. */
  readonly transport: PlatformTransport;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: FetchFunction;
}

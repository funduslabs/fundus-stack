import type { IFetchFunction } from "../../api/interfaces/IFetchFunction.ts";
import type { IClientTransport } from "./IClientTransport.ts";

/** How to create a platform client (`createPlatformClient`). */
export interface ICreatePlatformClientArgs {
  /**
   * The platform's base URL (`https://example.com`). Requests go to the
   * origin of the credential's tenant issuer, which must be this host, one
   * of its direct subdomains, or one of those of `demoPlatformUrl`.
   */
  readonly platformUrl: string;
  /**
   * The URL of the domain the demos of the installation are below
   * (`https://<platform.demos.baseDomain>`, e.g. `https://demo.example.com`),
   * when it has one. A credential of a demo is then accepted as well; without
   * it only tenants of `platformUrl` are. `moduleFetch` does not use it.
   */
  readonly demoPlatformUrl?: string;
  /**
   * The platform's address inside the installation
   * (`https://<platform.internalAddress>`, e.g. `https://fundus-platform:3000`).
   * With it every request of a server transport goes there instead of the
   * tenant's public address; the platform takes the tenant from the JWT.
   * It must be `https`, and `fetch` must present the service's client
   * certificate of the internal authority (`createMtlsFetch` of
   * `@fundusstack/server-sdk/mtls`).
   */
  readonly internalUrl?: string;
  /** Where the credential comes from: `serviceCredentials.exchange(…)` or `serviceCredentials.forTenant(…)`. */
  readonly transport: IClientTransport;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: IFetchFunction;
  /**
   * The W3C `traceparent` of the caller's active span (`formatTraceparent`
   * of `@fundusstack/server-sdk/http`), read for every request of a server transport
   * and sent with it, so the platform continues the caller's trace (policy
   * § 10.7 (2)). In the browser the module host sends its own.
   */
  readonly traceparent?: () => string | undefined;
}

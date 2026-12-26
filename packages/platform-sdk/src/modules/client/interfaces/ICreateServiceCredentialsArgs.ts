import type { IFetchFunction } from "../../api/interfaces/IFetchFunction.ts";
import type { IServiceClientAuthentication } from "./IServiceClientAuthentication.ts";

/** How a service gets its JWTs (`createServiceCredentials`). */
export interface ICreateServiceCredentialsArgs {
  /**
   * The platform's base URL (`https://example.com`), whose token endpoint
   * takes every tenant, demos on a domain of their own included. Which
   * tenants API calls are sent to is decided by the client (`createPlatformClient`).
   */
  readonly platformUrl: string;
  /**
   * The platform's address inside the installation, whose token endpoint the
   * service asks instead; it takes the tenant from the request. Must be
   * `https`, with a `fetch` that presents the service's client certificate.
   */
  readonly internalUrl?: string;
  /** The slug of the service, the `client_id` of its service account (`mcp-gateway`). */
  readonly serviceSlug: string;
  /** How the service authenticates at the token endpoint. */
  readonly authentication: IServiceClientAuthentication;
  /**
   * Milliseconds before expiry at which a cached JWT is renewed; default
   * 10 000, at most half of the JWT's lifetime (60 seconds, policy § 9.6 (2)).
   */
  readonly renewBeforeExpiry?: number;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: IFetchFunction;
}

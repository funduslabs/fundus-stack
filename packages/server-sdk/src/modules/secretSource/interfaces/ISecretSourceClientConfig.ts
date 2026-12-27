import type { ISecretSourceFetch } from "./ISecretSourceFetch.ts";
import type { ISecretSourceTokenRequest } from "./ISecretSourceTokenRequest.ts";

/**
 * Configuration of `createSecretSourceClient`: one registered secret source.
 */
export interface ISecretSourceClientConfig {
  /**
   * The URL the source is registered with. HTTPS, or HTTP for an address
   * inside the cluster (`isInternalAddress`); never with user info, a query
   * or a fragment.
   */
  readonly url: string;
  /**
   * A JWT of the platform for one call: `iss` the issuer of the tenant, `aud`
   * the `audience` the client names (the URL of the source), the claim
   * `tenantId`, and an `exp` of at most 60 seconds.
   */
  readonly token: (request: ISecretSourceTokenRequest) => Promise<string>;
  /**
   * `fetch` to use instead of the global one: `createMtlsFetch(identity).fetch`
   * of `@fundusstack/server-sdk/mtls` with a certificate of the tenant CA when the source
   * requires mutual TLS, or one that leaves through the way out of the gateway.
   */
  readonly fetch?: ISecretSourceFetch | undefined;
  /** Timeout of each request, in milliseconds. Default 10 000. */
  readonly timeout?: number | undefined;
  /**
   * Whether a URL is inside the cluster, so plain HTTP is allowed. Default:
   * loopback addresses, `localhost`, names without a dot, and names ending
   * in `.svc` or `.cluster.local`.
   */
  readonly isInternalAddress?: ((url: URL) => boolean) | undefined;
}

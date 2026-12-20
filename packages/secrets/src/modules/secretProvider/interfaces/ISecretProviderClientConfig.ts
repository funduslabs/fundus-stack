import type { ISecretProviderFetch } from "./ISecretProviderFetch.ts";
import type { ISecretProviderTokenRequest } from "./ISecretProviderTokenRequest.ts";

/**
 * Configuration of `createSecretProviderClient`.
 */
export interface ISecretProviderClientConfig {
  /**
   * Base URL of the secret provider, from the configuration of the
   * installation (`secretProviderSchema`). Without one, every reference is
   * refused.
   */
  readonly address?: string | undefined;
  /**
   * The service's own access token for the tenant of a reference, with the
   * `audience` the client names (`secret-provider`): the platform's client
   * credentials grant with that audience. The provider takes the tenant from
   * its `tenantId`.
   */
  readonly token: (request: ISecretProviderTokenRequest) => Promise<string>;
  /**
   * `fetch` to use instead of the global one. In an installation with mutual
   * TLS between its services the provider requires the service's client
   * certificate, so pass `createMtlsFetch(identity).fetch` of
   * `@fundusstack/mtls` there.
   */
  readonly fetch?: ISecretProviderFetch | undefined;
  /** Timeout of each request, in milliseconds. Default 10 000. */
  readonly timeout?: number | undefined;
}

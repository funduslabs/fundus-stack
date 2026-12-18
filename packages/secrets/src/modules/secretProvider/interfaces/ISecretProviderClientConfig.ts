import type { ISecretResolveContext } from "../../../interfaces/ISecretResolveContext.ts";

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
   * provider as audience. The provider takes the tenant from its `tenantId`.
   */
  readonly token: (context: ISecretResolveContext) => Promise<string>;
  /** Timeout of each request, in milliseconds. Default 10 000. */
  readonly timeout?: number | undefined;
}

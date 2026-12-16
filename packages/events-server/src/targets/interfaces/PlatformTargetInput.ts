import type { FetchFunction, ServiceCredentials } from "@fundusstack/platform-sdk";

/**
 * How a product reaches the platform from its outbox: with its own JWT for
 * each message's tenant (client credentials, policy § 9.7 (3)).
 */
export interface PlatformTargetInput {
  /** The platform's base URL. */
  readonly platformUrl: string;
  /**
   * The product's credentials (`createServiceCredentials`, or the deprecated
   * `createProductCredentials`), created once per process.
   */
  readonly credentials: Pick<ServiceCredentials, "forTenant">;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: FetchFunction;
}

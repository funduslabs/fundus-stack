import type { IFetchFunction, IServiceCredentials } from "@fundusstack/platform-sdk";

/**
 * How a product reaches the platform from its outbox: with its own JWT for
 * each message's tenant (client credentials, policy § 9.7 (3)).
 */
export interface IPlatformTarget {
  /** The platform's base URL. */
  readonly platformUrl: string;
  /** The URL of the domain the demos are below, as for `createPlatformClient`; without it a message of a demo is refused. */
  readonly demoPlatformUrl?: string;
  /** The product's credentials (`createServiceCredentials`), created once per process. */
  readonly credentials: Pick<IServiceCredentials, "forTenant">;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: IFetchFunction;
}

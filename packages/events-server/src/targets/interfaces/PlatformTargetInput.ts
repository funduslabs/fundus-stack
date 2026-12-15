import type { FetchFunction, ProductCredentials } from "@fundusstack/platform-sdk";

/**
 * How a product reaches the platform from its outbox: with its product
 * credential of each message's tenant (ADR G-0012 §5.2).
 */
export interface PlatformTargetInput {
  /** The platform's base URL. */
  readonly platformUrl: string;
  /** The product's credentials (`createProductCredentials`), created once per process. */
  readonly credentials: ProductCredentials;
  /** `fetch` to use instead of the global one. */
  readonly fetch?: FetchFunction;
}

import type { FakePlatform } from "@fundusstack/testing";

/**
 * Input of `exchangeProductJwt`.
 */
export interface ExchangeInput {
  /** The fake platform. */
  readonly fakePlatform: FakePlatform;
  /** The product's client secret. */
  readonly clientSecret: string;
  /** The JWT the product received for a request. */
  readonly subjectToken: string;
}

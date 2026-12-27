import type { IFakePlatform } from "@fundusstack/testing-sdk/fakes";

/**
 * Input of `exchangeProductJwt`.
 */
export interface ExchangeInput {
  /** The fake platform. */
  readonly fakePlatform: IFakePlatform;
  /** The product's client secret. */
  readonly clientSecret: string;
  /** The JWT the product received for a request. */
  readonly subjectToken: string;
}

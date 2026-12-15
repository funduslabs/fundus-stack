import type { TokenExchangeRequest } from "./TokenExchangeRequest.ts";

/**
 * A token exchange request of the token endpoint.
 */
export interface ExchangeTokenInput {
  /** The validated form body. */
  readonly body: TokenExchangeRequest;
}

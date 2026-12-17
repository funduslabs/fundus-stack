import type { TokenExchangeRequest } from "./TokenExchangeRequest.ts";

/**
 * A token exchange request of `service-gateway` for a credential of a client.
 */
export interface ExchangeGatewayCredentialInput {
  /** The validated form body. */
  readonly body: TokenExchangeRequest;
  /** The common name of the client certificate of the connection, when the internal authority issued it. */
  readonly peerName: string | undefined;
}

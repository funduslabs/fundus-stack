import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TokenExchangeRequest } from "./TokenExchangeRequest.ts";
import type { UserPrincipal } from "../../../interfaces/UserPrincipal.ts";

/**
 * A token exchange request of `service-gateway` for a credential of a client.
 */
export interface ExchangeGatewayCredentialInput {
  /** The validated form body. */
  readonly body: TokenExchangeRequest;
  /** The common name of the client certificate of the connection, when the internal authority issued it. */
  readonly peerName: string | undefined;
  /** Authenticates an OAuth access token (`foat_…`) of the tenant; the oauth module's. */
  readonly authenticateOAuthAccessToken: (input: {
    readonly tenant: Tenant;
    readonly token: string;
  }) => Promise<UserPrincipal | undefined>;
}

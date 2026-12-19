import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITokenExchangeRequest } from "./ITokenExchangeRequest.ts";
import type { IUserPrincipal } from "../../../interfaces/IUserPrincipal.ts";

/**
 * A token exchange request of `service-gateway` for a credential of a client.
 */
export interface IExchangeGatewayCredentialArgs {
  /** The validated form body. */
  readonly body: ITokenExchangeRequest;
  /** The common name of the client certificate of the connection, when the internal authority issued it. */
  readonly peerName: string | undefined;
  /** Authenticates an OAuth access token (`foat_…`) of the tenant; the oauth module's. */
  readonly authenticateOAuthAccessToken: (input: {
    readonly tenant: ITenant;
    readonly token: string;
  }) => Promise<IUserPrincipal | undefined>;
}

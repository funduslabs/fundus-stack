import type { components } from "../../../generated/v1.ts";
import type { IJwtBearerGrant } from "./IJwtBearerGrant.ts";
import type { IPlatformApi } from "./IPlatformApi.ts";
import type { IServiceClientAuthentication } from "./IServiceClientAuthentication.ts";

/** Input of `requestServiceCredential`. */
export interface IRequestServiceCredentialArgs {
  /** The client of the platform's base URL. */
  readonly api: IPlatformApi;
  /** The URL of the token endpoint, the `aud` of a client assertion. */
  readonly tokenEndpoint: string;
  /** The slug of the service, the `client_id`. */
  readonly serviceSlug: string;
  /** How the service authenticates. */
  readonly authentication: IServiceClientAuthentication;
  /** The grant and its parameters, without client authentication. */
  readonly grant:
    | components["schemas"]["ClientCredentialsRequest"]
    | components["schemas"]["TokenExchangeRequest"]
    | IJwtBearerGrant;
  /** The tenant the JWT must be issued for. */
  readonly tenantId: string;
}

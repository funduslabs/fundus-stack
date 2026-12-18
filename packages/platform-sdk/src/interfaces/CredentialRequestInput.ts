import type { components } from "../generated/v1.ts";
import type { JwtBearerGrant } from "./JwtBearerGrant.ts";
import type { PlatformApi } from "./PlatformApi.ts";
import type { ServiceClientAuthentication } from "./ServiceClientAuthentication.ts";

/** Input of `requestServiceCredential`. */
export interface CredentialRequestInput {
  /** The client of the platform's base URL. */
  readonly api: PlatformApi;
  /** The URL of the token endpoint, the `aud` of a client assertion. */
  readonly tokenEndpoint: string;
  /** The slug of the service, the `client_id`. */
  readonly serviceSlug: string;
  /** How the service authenticates. */
  readonly authentication: ServiceClientAuthentication;
  /** The grant and its parameters, without client authentication. */
  readonly grant:
    | components["schemas"]["ClientCredentialsRequest"]
    | components["schemas"]["TokenExchangeRequest"]
    | JwtBearerGrant;
  /** The tenant the JWT must be issued for. */
  readonly tenantId: string;
}

import type { IExchangedJwtCredential } from "./IExchangedJwtCredential.ts";
import type { IOAuthAccessTokenCredential } from "./IOAuthAccessTokenCredential.ts";
import type { IProductJwtCredential } from "./IProductJwtCredential.ts";
import type { ISessionCredential } from "./ISessionCredential.ts";

/**
 * A user of the request's tenant.
 */
export interface IUserPrincipal {
  /** Kind of principal. */
  readonly type: "user";
  /** Id of the user. */
  readonly id: string;
  /** The user's tenant, always the tenant of the host. */
  readonly tenantId: string;
  /** The user's mail address. */
  readonly email: string;
  /**
   * How the request was authenticated: a browser session, a forwarded
   * product JWT, the JWT of the gateway or an OAuth access token.
   */
  readonly credential:
    | ISessionCredential
    | IProductJwtCredential
    | IExchangedJwtCredential
    | IOAuthAccessTokenCredential;
}

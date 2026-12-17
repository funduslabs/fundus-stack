import type { ExchangedJwtCredential } from "./ExchangedJwtCredential.ts";
import type { OAuthAccessTokenCredential } from "./OAuthAccessTokenCredential.ts";
import type { ProductJwtCredential } from "./ProductJwtCredential.ts";
import type { SessionCredential } from "./SessionCredential.ts";

/**
 * A user of the request's tenant.
 */
export interface UserPrincipal {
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
    | SessionCredential
    | ProductJwtCredential
    | ExchangedJwtCredential
    | OAuthAccessTokenCredential;
}

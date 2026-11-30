import type { OAuthAccessTokenCredential } from "./OAuthAccessTokenCredential.ts";
import type { ProductJwtCredential } from "./ProductJwtCredential.ts";
import type { SessionCredential } from "./SessionCredential.ts";
import type { TokenCredential } from "./TokenCredential.ts";

/**
 * A user of the request's tenant.
 */
export interface UserPrincipal {
  /** Kind of principal. */
  readonly type: "user";
  /** Id of the user, `usr_…`. */
  readonly id: string;
  /** The user's tenant, always the tenant of the host. */
  readonly tenantId: string;
  /** The user's mail address. */
  readonly email: string;
  /** How the request was authenticated: a browser session, a personal access token, a forwarded product JWT or an OAuth access token. */
  readonly credential:
    | SessionCredential
    | TokenCredential
    | ProductJwtCredential
    | OAuthAccessTokenCredential;
}

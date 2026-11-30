import type { ProductJwtCredential } from "./ProductJwtCredential.ts";
import type { TokenCredential } from "./TokenCredential.ts";

/**
 * A service account of the request's tenant, authenticated with one of its
 * API tokens or a forwarded product JWT.
 */
export interface ServiceAccountPrincipal {
  /** Kind of principal. */
  readonly type: "service_account";
  /** Id of the service account, `sac_…`. */
  readonly id: string;
  /** The account's tenant, always the tenant of the host. */
  readonly tenantId: string;
  /** How the request was authenticated. */
  readonly credential: TokenCredential | ProductJwtCredential;
}

import type { ExchangedJwtCredential } from "./ExchangedJwtCredential.ts";
import type { ProductJwtCredential } from "./ProductJwtCredential.ts";
import type { ServiceCredential } from "./ServiceCredential.ts";
import type { ServiceAccountTokenCredential } from "./ServiceAccountTokenCredential.ts";

/**
 * A service account of the request's tenant: one that a tenant created,
 * authenticated with an access token it got with `client_credentials` or a
 * JWT a service forwarded or got by token exchange for it, or the service account of a service of the
 * installation (its `id` is the slug of the service), authenticated with
 * its own JWT.
 */
export interface ServiceAccountPrincipal {
  /** Kind of principal. */
  readonly type: "service_account";
  /** Id of the service account, the slug for a service of the installation. */
  readonly id: string;
  /** The account's tenant, always the tenant of the host. */
  readonly tenantId: string;
  /** How the request was authenticated. */
  readonly credential:
    | ServiceAccountTokenCredential
    | ProductJwtCredential
    | ExchangedJwtCredential
    | ServiceCredential;
}

/**
 * A bearer token for the platform API and what the SDK reads from it: the
 * tenant issuer, whose origin serves the tenant's API, and the tenant.
 */
export interface IPlatformCredential {
  /** The JWT sent as `Authorization: Bearer`. */
  readonly token: string;
  /** The tenant issuer `https://<tenant-host>/` (claim `iss`). */
  readonly issuer: string;
  /** The tenant of the token (claim `tenantId`). */
  readonly tenantId: string;
}

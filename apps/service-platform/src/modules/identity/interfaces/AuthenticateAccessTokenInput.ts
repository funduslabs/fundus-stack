import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * An OAuth access token presented on a tenant host.
 */
export interface AuthenticateAccessTokenInput {
  /** The tenant of the host. */
  readonly tenant: Tenant;
  /** The bearer token. */
  readonly token: string;
}

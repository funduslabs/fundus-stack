import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * A JWT bearer token to authenticate on a tenant host.
 */
export interface AuthenticateProductJwtInput {
  /** The tenant of the host; the JWT must be issued for it. */
  readonly tenant: Tenant;
  /** The JWT from `Authorization: Bearer`. */
  readonly token: string;
}

import type { Tenant } from "../../tenancy/index.ts";

/**
 * A bearer token to authenticate on a tenant host.
 */
export interface AuthenticateTokenInput {
  /** The tenant of the host; tokens of other tenants are not found. */
  readonly tenant: Tenant;
  /** The token from `Authorization: Bearer`. */
  readonly token: string;
}

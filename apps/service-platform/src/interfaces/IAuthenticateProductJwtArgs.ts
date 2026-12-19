import type { ITenant } from "./ITenant.ts";

/**
 * A JWT bearer token to authenticate on a tenant host.
 */
export interface IAuthenticateProductJwtArgs {
  /** The tenant of the host; the JWT must be issued for it. */
  readonly tenant: ITenant;
  /** The JWT from `Authorization: Bearer`. */
  readonly token: string;
}

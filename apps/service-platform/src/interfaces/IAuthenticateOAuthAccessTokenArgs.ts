import type { ITenant } from "./ITenant.ts";

/**
 * An OAuth access token presented on a tenant host.
 */
export interface IAuthenticateOAuthAccessTokenArgs {
  /** The tenant of the host. */
  readonly tenant: ITenant;
  /** The bearer token. */
  readonly token: string;
}

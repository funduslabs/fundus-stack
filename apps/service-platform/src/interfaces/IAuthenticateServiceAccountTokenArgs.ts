import type { ITenant } from "./ITenant.ts";

/**
 * An opaque access token of a service account to authenticate on a tenant host.
 */
export interface IAuthenticateServiceAccountTokenArgs {
  /** The tenant of the host; the token must be one of it. */
  readonly tenant: ITenant;
  /** The access token from `Authorization: Bearer`. */
  readonly token: string;
  /** The receiver of the request: `platform` or the slug of a product. */
  readonly audience: string;
}

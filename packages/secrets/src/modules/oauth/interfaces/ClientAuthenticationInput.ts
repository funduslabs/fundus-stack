import type { OAuthClientAuthMethod } from "./OAuthClientAuthMethod.ts";
import type { OAuthClientCredentials } from "./OAuthClientCredentials.ts";
import type { OAuthTarget } from "./OAuthTarget.ts";

/**
 * The client to authenticate and the tenant whose secret it uses.
 */
export interface ClientAuthenticationInput {
  /** The target the client belongs to. */
  readonly target: OAuthTarget;
  /** The client. */
  readonly client: OAuthClientCredentials;
  /** The tenant; resolves the secret reference and binds a registered secret. */
  readonly tenantId: string;
  /** The method to use instead of the client's own, e.g. one the revocation endpoint accepts. */
  readonly method?: OAuthClientAuthMethod;
  /** Cancels resolving the secret. */
  readonly signal?: AbortSignal | undefined;
}

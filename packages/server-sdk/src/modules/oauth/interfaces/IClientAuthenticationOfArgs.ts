import type { IOAuthClientAuthMethod } from "./IOAuthClientAuthMethod.ts";
import type { IOAuthClientCredentials } from "./IOAuthClientCredentials.ts";
import type { IOAuthTarget } from "./IOAuthTarget.ts";

/**
 * The client to authenticate and the tenant whose secret it uses.
 */
export interface IClientAuthenticationOfArgs {
  /** The target the client belongs to. */
  readonly target: IOAuthTarget;
  /** The client. */
  readonly client: IOAuthClientCredentials;
  /** The tenant; resolves the secret reference and binds a registered secret. */
  readonly tenantId: string;
  /** The method to use instead of the client's own, e.g. one the revocation endpoint accepts. */
  readonly method?: IOAuthClientAuthMethod;
  /** Cancels resolving the secret. */
  readonly signal?: AbortSignal | undefined;
}

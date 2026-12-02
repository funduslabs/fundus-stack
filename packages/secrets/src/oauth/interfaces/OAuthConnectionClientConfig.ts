import type { KeyRing } from "../../interfaces/KeyRing.ts";
import type { SecretResolver } from "../../interfaces/SecretResolver.ts";

/**
 * Configuration of `createOAuthConnectionClient`.
 */
export interface OAuthConnectionClientConfig {
  /** Encrypts tokens, client secrets from registration and the `state`. */
  readonly keyRing: KeyRing;
  /** Resolves `clientSecret.reference` of pre-registered clients; needed only for those. */
  readonly secretResolver?: SecretResolver;
  /** Timeout of each request to the target, in milliseconds. Default 10 000. */
  readonly timeout?: number;
  /** How long a person may take to authorize, in milliseconds. Default 600 000 (10 minutes). */
  readonly authorizationTtl?: number;
  /**
   * Extra check of every URL before it is called, e.g. to refuse internal
   * addresses. HTTPS (plain HTTP only to loopback) is always required.
   */
  readonly isAllowedUrl?: (url: URL) => boolean;
}

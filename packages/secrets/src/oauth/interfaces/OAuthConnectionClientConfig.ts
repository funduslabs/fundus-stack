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
   * The product's egress policy: whether a URL may be called, e.g. an
   * allowlist of target hosts, or `() => true` behind an egress proxy that
   * blocks internal networks. Checked on top of the built-in rules: HTTPS,
   * and no internal address, as an IP literal or as a host name's
   * resolved addresses.
   */
  readonly isAllowedUrl: (url: URL) => boolean;
  /** Allows loopback hosts, plain HTTP included. For development and tests only. Default `false`. */
  readonly allowLoopback?: boolean;
}

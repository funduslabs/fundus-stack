import type { KeyRing } from "../../../interfaces/KeyRing.ts";
import type { SecretResolver } from "../../../interfaces/SecretResolver.ts";
import type { OAuthWayOut } from "./OAuthWayOut.ts";

/**
 * Configuration of `createOAuthConnectionClient`.
 */
export interface OAuthConnectionClientConfig {
  /**
   * Encrypts tokens, client secrets and the `state`. With envelope
   * encryption this is the tenant's data key (`dataKeys.keyRingOf(tenantId)`),
   * so make one client per tenant; making one is cheap.
   */
  readonly keyRing: KeyRing;
  /**
   * Key rings that only decrypt: those of ciphertexts stored before a move
   * to `keyRing`, e.g. a key ring of the installation. `reEncryptGrant`
   * and `reEncryptClientSecret` move such ciphertexts to `keyRing`; after
   * that, drop the ring. Default none.
   */
  readonly previousKeyRings?: readonly KeyRing[];
  /** Resolves `clientSecret.reference` of pre-registered clients; needed only for those. */
  readonly secretResolver?: SecretResolver;
  /** Timeout of each request to the target, in milliseconds. Default 10 000. */
  readonly timeout?: number;
  /** How long a person may take to authorize, in milliseconds. Default 600 000 (10 minutes). */
  readonly authorizationTtl?: number;
  /**
   * Calls every target through the way out of `service-gateway` (policy
   * § 9.5 (6)), e.g. what `createWayOutFetch` of `@fundusstack/server`
   * returns for the client's tenant: the service connects to no URL a tenant
   * entered. The gateway then refuses blocked, loopback, metadata and cluster
   * addresses, so private addresses are accepted here. Without it the client
   * connects itself and refuses internal addresses.
   */
  readonly wayOut?: OAuthWayOut;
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

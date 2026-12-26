import type { IKeyRing } from "../../secrets/interfaces/IKeyRing.ts";
import type { ISecretResolver } from "../../secrets/interfaces/ISecretResolver.ts";
import type { IOAuthWayOut } from "./IOAuthWayOut.ts";

/**
 * Configuration of `createOAuthConnectionClient`.
 */
export interface IOAuthConnectionClientConfig {
  /**
   * Encrypts tokens, client secrets and the `state`. With envelope
   * encryption this is the tenant's data key (`dataKeys.keyRingOf(tenantId)`),
   * so make one client per tenant; making one is cheap.
   */
  readonly keyRing: IKeyRing;
  /**
   * Key rings that only decrypt: those of ciphertexts stored before a move
   * to `keyRing`, e.g. a key ring of the installation. `reEncryptGrant`
   * and `reEncryptClientSecret` move such ciphertexts to `keyRing`; after
   * that, drop the ring. Default none.
   */
  readonly previousKeyRings?: readonly IKeyRing[];
  /** Resolves `clientSecret.reference` of pre-registered clients; needed only for those. */
  readonly secretResolver?: ISecretResolver;
  /** Timeout of each request to the target, in milliseconds. Default 10 000. */
  readonly timeout?: number;
  /** How long a person may take to authorize, in milliseconds. Default 600 000 (10 minutes). */
  readonly authorizationTtl?: number;
  /**
   * Calls every target through the way out of `service-gateway` (policy
   * § 9.5 (6)), e.g. what `createWayOutFetch` of `@fundusstack/server-sdk/http`
   * returns for the client's tenant: the service connects to no URL a tenant
   * entered. The gateway refuses blocked, loopback, metadata and cluster
   * addresses on the address it connects to, so private addresses are
   * accepted here unless it blocks them.
   */
  readonly wayOut: IOAuthWayOut;
  /**
   * The product's egress policy: whether a URL may be called, e.g. an
   * allowlist of target hosts, or `() => true`. Checked on top of the
   * built-in rules: HTTPS and no loopback host.
   */
  readonly isAllowedUrl: (url: URL) => boolean;
  /** Allows loopback hosts, plain HTTP included. For development and tests only. Default `false`. */
  readonly isLoopbackAllowed?: boolean;
}

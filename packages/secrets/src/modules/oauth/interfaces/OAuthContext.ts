import type { KeyRing } from "../../../interfaces/KeyRing.ts";
import type { SecretResolver } from "../../../interfaces/SecretResolver.ts";
import type { OAuthWayOut } from "./OAuthWayOut.ts";

/**
 * The configuration of an OAuth connection client with defaults filled in,
 * passed to each of its steps.
 */
export interface OAuthContext {
  /** Encrypts tokens, registered client secrets and the `state`. */
  readonly keyRing: KeyRing;
  /** Key rings that only decrypt, tried after `keyRing`. */
  readonly previousKeyRings: readonly KeyRing[];
  /** Resolves client secret references. */
  readonly secretResolver?: SecretResolver;
  /** Timeout of each request, in milliseconds. */
  readonly timeout: number;
  /** Lifetime of a `state`, in milliseconds. */
  readonly authorizationTtl: number;
  /** The product's extra URL check. */
  readonly isAllowedUrl: (url: URL) => boolean;
  /** Calls targets through the way out of the gateway; without it they are called directly. */
  readonly wayOut?: OAuthWayOut;
  /** Whether loopback hosts may be called. */
  readonly allowLoopback: boolean;
}

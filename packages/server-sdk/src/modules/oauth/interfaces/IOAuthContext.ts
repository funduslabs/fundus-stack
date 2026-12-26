import type { IKeyRing } from "../../secrets/interfaces/IKeyRing.ts";
import type { ISecretResolver } from "../../secrets/interfaces/ISecretResolver.ts";
import type { IOAuthWayOut } from "./IOAuthWayOut.ts";

/**
 * The configuration of an OAuth connection client with defaults filled in,
 * passed to each of its steps.
 */
export interface IOAuthContext {
  /** Encrypts tokens, registered client secrets and the `state`. */
  readonly keyRing: IKeyRing;
  /** Key rings that only decrypt, tried after `keyRing`. */
  readonly previousKeyRings: readonly IKeyRing[];
  /** Resolves client secret references. */
  readonly secretResolver?: ISecretResolver;
  /** Timeout of each request, in milliseconds. */
  readonly timeout: number;
  /** Lifetime of a `state`, in milliseconds. */
  readonly authorizationTtl: number;
  /** The product's extra URL check. */
  readonly isAllowedUrl: (url: URL) => boolean;
  /** Calls targets through the way out of the gateway. */
  readonly wayOut: IOAuthWayOut;
  /** Whether loopback hosts may be called. */
  readonly isLoopbackAllowed: boolean;
}

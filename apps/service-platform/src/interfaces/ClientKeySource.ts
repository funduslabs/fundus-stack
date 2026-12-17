import type { ClientJwks } from "./ClientJwks.ts";

/**
 * Where the public keys of a client are: registered, or behind a URL.
 */
export interface ClientKeySource {
  /** The registered keys, or `null`. */
  readonly jwks: ClientJwks | null;
  /** The URL of the keys, or `null`. */
  readonly jwksUri: string | null;
}

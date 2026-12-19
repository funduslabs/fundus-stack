import type { IClientJwks } from "./IClientJwks.ts";

/**
 * Where the public keys of a client are: registered, or behind a URL.
 */
export interface IClientKeySource {
  /** The registered keys, or `null`. */
  readonly jwks: IClientJwks | null;
  /** The URL of the keys, or `null`. */
  readonly jwksUri: string | null;
}

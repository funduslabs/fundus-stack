import type { ISecretResolveContext } from "../../secrets/interfaces/ISecretResolveContext.ts";

/**
 * What the client of a secret source asks a token for: the tenant it calls
 * for and the `aud` of the JWT.
 */
export interface ISecretSourceTokenRequest extends ISecretResolveContext {
  /** The `aud` the JWT must have: the URL of the source, without a trailing `/`. */
  readonly audience: string;
}

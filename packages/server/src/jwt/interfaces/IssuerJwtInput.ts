/**
 * What {@link verifyJwtOfIssuer} verifies.
 */
export interface IssuerJwtInput {
  /** The compact JWT. */
  readonly token: string;
  /** Required `aud`, when the caller expects one. */
  readonly audience?: string;
  /** Reads a JSON document of the issuer (metadata, JWKS); defaults to `fetch`. */
  readonly fetchJson?: (url: URL) => Promise<unknown>;
}

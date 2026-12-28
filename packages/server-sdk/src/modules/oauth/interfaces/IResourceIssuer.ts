/**
 * The authorization server of a protected resource, as its metadata
 * (RFC 9728) or the caller names it.
 */
export interface IResourceIssuer {
  /** The issuer of the authorization server. */
  readonly issuer: string;
  /** The resource the metadata names; absent when the caller named the issuer. */
  readonly resource: string | undefined;
  /** The scopes of the challenge, else those the metadata lists (for a configured issuer: if it names that issuer). */
  readonly scopes: readonly string[] | undefined;
}

/**
 * The credential of a request authenticated with an opaque bearer token: a
 * personal access token of a user or an API token of a service account.
 */
export interface TokenCredential {
  /** Kind of credential. */
  readonly type: "token";
  /** Id of the token (`pat_…` or `apt_…`). */
  readonly tokenId: string;
}

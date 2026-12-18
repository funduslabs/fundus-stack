/** A session or opaque token of a request that the gateway exchanges for a JWT. */
export interface IPresentedCredential {
  /**
   * `session`: the user session cookie; `operator`: the operator session
   * cookie; `bearer`: the access token of a service account; `oauth`: an
   * OAuth access token of a user, for a product only.
   */
  readonly kind: "session" | "operator" | "bearer" | "oauth";
  /** The session ID or token, as the platform reads it. */
  readonly value: string;
}

/** A session or opaque token of a request that the gateway exchanges for a JWT. */
export interface PresentedCredential {
  /**
   * `session`: the user session cookie; `operator`: the operator session
   * cookie; `bearer`: the access token of a service account.
   */
  readonly kind: "session" | "operator" | "bearer";
  /** The session ID or token, as the platform reads it. */
  readonly value: string;
}

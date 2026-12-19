/**
 * An account at an identity provider: the provider and the `sub` of its ID tokens.
 */
export interface IExternalIdentityKey {
  /** The identity provider. */
  readonly identityProviderId: string;
  /** The `sub`. */
  readonly subject: string;
}

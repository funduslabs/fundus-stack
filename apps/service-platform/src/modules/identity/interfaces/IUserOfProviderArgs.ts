/**
 * A user and an identity provider.
 */
export interface IUserOfProviderArgs {
  /** The identity provider. */
  readonly identityProviderId: string;
  /** The user. */
  readonly userId: string;
}

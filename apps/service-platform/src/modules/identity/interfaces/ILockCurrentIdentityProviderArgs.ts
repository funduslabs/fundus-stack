/**
 * An identity provider a change names, and the version the caller last saw.
 */
export interface ILockCurrentIdentityProviderArgs {
  /** Id of the identity provider in the path. */
  readonly identityProviderId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}

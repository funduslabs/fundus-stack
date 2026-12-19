/**
 * A single sign-on to start.
 */
export interface IStartSsoSignInArgs {
  /** The identity provider of the tenant. */
  readonly identityProviderId: string;
  /** Where the browser goes after the sign-in, a path of the tenant's origin. */
  readonly returnTo?: string;
}

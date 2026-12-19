/**
 * Credentials whose access tokens end.
 */
export interface IRevokeServiceAccountTokensArgs {
  /** The credentials. */
  readonly credentialIds: readonly string[];
}

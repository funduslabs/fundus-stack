/** The claims of a platform JWT that the SDK reads (unverified; the platform verifies). */
export interface ITokenClaims {
  /** The tenant issuer `https://<tenant-host>/`. */
  readonly iss: string;
  /** The tenant of the token. */
  readonly tenantId: string;
}

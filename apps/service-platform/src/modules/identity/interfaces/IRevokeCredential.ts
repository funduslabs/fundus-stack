/**
 * A credential of a service account to revoke.
 */
export interface IRevokeCredential {
  /** The service account of the path. */
  readonly serviceAccountId: string;
  /** The credential. */
  readonly credentialId: string;
}

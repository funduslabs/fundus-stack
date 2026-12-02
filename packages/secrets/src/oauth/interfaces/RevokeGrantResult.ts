/**
 * The outcome of `revokeGrant`.
 */
export interface RevokeGrantResult {
  /** Whether the target was asked to revoke; `false` when it offers no revocation endpoint. */
  readonly revoked: boolean;
}

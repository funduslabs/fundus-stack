/**
 * The outcome of `revokeGrant`.
 */
export interface IRevokeGrantResult {
  /** Whether the target was asked to revoke; `false` when it offers no revocation endpoint. */
  readonly isRevoked: boolean;
}

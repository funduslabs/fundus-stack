/**
 * Grants to revoke: of a user, an application, both, or one grant.
 */
export interface IRevokeGrantRowsArgs {
  /** Only this user's. */
  readonly userId?: string;
  /** Only this application's. */
  readonly applicationId?: string;
  /** Only this grant. */
  readonly grantId?: string;
  /** Why they are revoked. */
  readonly reason: string;
  /** When. */
  readonly at: Date;
}

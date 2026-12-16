/**
 * The grants of a tenant to revoke: those it had at a moment.
 */
export interface RevokeGrantsCreatedUntilInput {
  /** Only grants created up to this moment. */
  readonly createdUntil: Date;
  /** Why they are revoked. */
  readonly reason: string;
}

import type { SQL } from "drizzle-orm";
/**
 * The grants of a tenant to revoke: those it had at a moment.
 */
export interface RevokeGrantsCreatedUntilInput {
  /** Only grants created up to this moment, on the database's clock (`eventCutoffOf`, `now()`). */
  readonly createdUntil: SQL;
  /** Why they are revoked. */
  readonly reason: string;
}

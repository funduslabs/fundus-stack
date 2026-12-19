import type { SQL } from "drizzle-orm";
/**
 * The credentials of a service account created up to a moment.
 */
export interface ILockOpenCredentialsOfServiceAccountArgs {
  /** The service account. */
  readonly serviceAccountId: string;
  /** Only credentials created up to this moment, on the database's clock (`eventCutoffOf`, `now()`). */
  readonly createdUntil: SQL;
}

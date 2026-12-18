import type { SQL } from "drizzle-orm";
/**
 * What of a tenant is not revoked yet, up to a moment.
 */
export interface OpenOfTenantInput {
  /** Only what was created up to this moment, on the database's clock (`eventCutoffOf`, `now()`). */
  readonly createdUntil: SQL;
}

import type { PostgresRole } from "../../interfaces/PostgresRole.ts";

/**
 * A service's database and the two roles an operator creates for it.
 */
export interface ServiceDatabase {
  /** Name of the database. */
  readonly database: string;
  /** Owner role: may create schemas in the database; the service migrates with it. */
  readonly owner: PostgresRole;
  /** Application role: a plain login role without `BYPASSRLS`; the service serves with it. */
  readonly application: PostgresRole;
}

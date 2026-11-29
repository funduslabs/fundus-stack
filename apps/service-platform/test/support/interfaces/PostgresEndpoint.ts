import type { PostgresRole } from "./PostgresRole.ts";

/**
 * How to reach the PostgreSQL container of the test run, and its roles: the
 * superuser (only for steps that set up or inspect the database), the owner
 * role the service migrates with and the application role it serves with.
 */
export interface PostgresEndpoint {
  /** Host the mapped port listens on. */
  readonly host: string;
  /** Mapped port of PostgreSQL. */
  readonly port: number;
  /** Name of the database the service uses. */
  readonly database: string;
  /** Superuser; bypasses row-level security. */
  readonly superuser: PostgresRole;
  /** Owner of the `platform` schema and its tables (`platform.database.ownerUrl`). */
  readonly owner: PostgresRole;
  /** Application role (`platform.database.url`): no owner, no `BYPASSRLS`. */
  readonly application: PostgresRole;
  /** Superuser connection URL of the service's database. */
  readonly url: string;
}

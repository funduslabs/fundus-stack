import type { IPostgresRole } from "./IPostgresRole.ts";

/**
 * How to reach the PostgreSQL container of the test run, and its roles: the
 * superuser (only for steps that set up or inspect the database), the owner
 * role the service migrates with and the application role it serves with
 * (ADR G-0011 §7.4.3).
 */
export interface IPostgresEndpoint {
  /** Host the mapped port listens on. */
  readonly host: string;
  /** Mapped port of PostgreSQL. */
  readonly port: number;
  /** Name of the database the service uses. */
  readonly database: string;
  /** Superuser; bypasses row-level security. */
  readonly superuser: IPostgresRole;
  /** Owner role: may create schemas in the database, migrates and owns the tables. */
  readonly owner: IPostgresRole;
  /** Application role: no owner of the tables, no `BYPASSRLS`. */
  readonly application: IPostgresRole;
  /** Host and port on the run's network, when PostgreSQL was started on one. */
  readonly network?: { readonly host: string; readonly port: number };
  /** Superuser connection URL of the service's database. */
  readonly url: string;
}

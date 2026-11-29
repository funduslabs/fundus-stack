/**
 * How to reach the PostgreSQL container of the test run.
 */
export interface PostgresEndpoint {
  /** Host the mapped port listens on. */
  readonly host: string;
  /** Mapped port of PostgreSQL. */
  readonly port: number;
  /** Superuser name. */
  readonly user: string;
  /** Superuser password. */
  readonly password: string;
  /** Name of the database the service uses. */
  readonly database: string;
  /** Connection URL, `postgres://user:password@host:port/database`. */
  readonly url: string;
}

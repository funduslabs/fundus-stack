/**
 * A login role of the test PostgreSQL.
 */
export interface PostgresRole {
  /** Role name. */
  readonly user: string;
  /** Password. */
  readonly password: string;
}

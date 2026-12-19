/**
 * A login role of the test PostgreSQL.
 */
export interface IPostgresRole {
  /** Role name. */
  readonly user: string;
  /** Password. */
  readonly password: string;
}

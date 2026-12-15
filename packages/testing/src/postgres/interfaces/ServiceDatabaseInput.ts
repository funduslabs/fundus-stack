/**
 * Input of `createServiceDatabase`.
 */
export interface ServiceDatabaseInput {
  /** Superuser connection URL of the PostgreSQL to create it in. */
  readonly url: string;
  /** Name of the database; the roles are `<database>_owner` and `<database>_app`. */
  readonly database: string;
}

/**
 * The service's database as the data isolation feature inspects it.
 */
export interface IContractDatabase {
  /** URL of a role that may read the catalogs and every row: the superuser of the test PostgreSQL. */
  readonly url: string;
  /** URL of the application role the service serves with. */
  readonly applicationUrl: string;
  /** The service's PostgreSQL schema, e.g. `platform`. */
  readonly schema: string;
  /**
   * Tables of the schema that belong to no tenant (the tenants themselves,
   * signing keys, migration records). Each must exist; every other table is
   * a tenant table and must have `tenant_id`.
   */
  readonly globalTables: readonly string[];
}

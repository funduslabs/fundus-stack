/**
 * One table of the schema `platform` with rows of tenants, as the final
 * deletion of a tenant deletes them.
 */
export interface ITenantDataTable {
  /** Name of the table, without the schema; it has a column `tenant_id`. */
  readonly table: string;
  /** When each row's `id` is an object of this SpiceDB definition. */
  readonly objectType?: "user" | "team" | "role" | "service_account" | "delegation";
}

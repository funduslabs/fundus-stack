/** The definitions in which `readTenantLinks` looks for the objects of a tenant. */
export interface IReadTenantLinksArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Names of the definitions; those of what tenants share are left out. */
  readonly types: readonly string[];
}

/**
 * One license of a tenant, as operators name it (`/tenants/{id}/licenses/{licenseId}`).
 */
export interface TenantLicenseInput {
  /** The tenant, `ten_…`. */
  readonly tenantId: string;
  /** Id of the license, `lic_…`. */
  readonly licenseId: string;
}

/**
 * Names a tenant-wide right of one tenant.
 */
export interface TenantPermissionCheckInput {
  /** The tenant. */
  readonly tenantId: string;
  /** `owner`, or a permission id: `platform.manage_users`, `notes.edit`, `x-invoices.approve`. */
  readonly permission: string;
}

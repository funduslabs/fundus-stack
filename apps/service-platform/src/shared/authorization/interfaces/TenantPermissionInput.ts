import type { TenantPermission } from "./TenantPermission.ts";

/**
 * Names a tenant-wide right of the request's principal in the request's tenant.
 */
export interface TenantPermissionInput {
  /** The right, e.g. `platform.manage_users`. */
  readonly permission: TenantPermission;
}

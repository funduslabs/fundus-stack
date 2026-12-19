import type { ITenantPermission } from "./ITenantPermission.ts";

/**
 * Names a tenant-wide right of the request's principal in the request's tenant.
 */
export interface IRequiredTenantPermission {
  /** The right, e.g. `platform.manage_users`. */
  readonly permission: ITenantPermission;
}

import type { TenantPermission } from "./TenantPermission.ts";

/**
 * Names several tenant-wide rights of the request's principal.
 */
export interface TenantPermissionsInput {
  /** The rights, e.g. `platform.manage_users`. */
  readonly permissions: readonly TenantPermission[];
}

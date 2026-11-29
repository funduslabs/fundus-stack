import type { TenantPermission } from "./interfaces/TenantPermission.ts";

/**
 * The name of a tenant-wide right in the SpiceDB `tenant` definition:
 * `platform.manage_users` is `platform_manage_users`, `member` stays.
 */
export function spiceDbPermissionOf(permission: TenantPermission): string {
  return permission.replaceAll(".", "_");
}

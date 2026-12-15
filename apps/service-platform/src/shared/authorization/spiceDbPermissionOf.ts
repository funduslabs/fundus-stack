import { spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { TenantPermission } from "./interfaces/TenantPermission.ts";

/**
 * The name of a tenant-wide right in the SpiceDB `tenant` definition:
 * `platform.manage_users` is `platform_manage_users`, `member` stays and
 * `owner` is `is_owner` (the relation `owner` of active members).
 */
export function spiceDbPermissionOf(permission: TenantPermission): string {
  if (permission === "owner") return "is_owner";
  return spiceDbPermissionNameOf(permission);
}

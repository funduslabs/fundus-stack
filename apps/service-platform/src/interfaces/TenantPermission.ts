import type { PlatformPermissionId } from "./PlatformPermissionId.ts";
import type { ServicePermissionId } from "./ServicePermissionId.ts";

/**
 * A tenant-wide right an operation needs (`x-fundus-permission`):
 * `owner` (an active holder of the built-in
 * `owner` role), a platform permission id (`platform.manage_users`,
 * ADR G-0012 §6.6) or a right of services (`platform.write_relationships`).
 */
export type TenantPermission = "owner" | PlatformPermissionId | ServicePermissionId;

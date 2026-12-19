import type { IPlatformPermissionId } from "./IPlatformPermissionId.ts";
import type { IServicePermissionId } from "./IServicePermissionId.ts";

/**
 * A tenant-wide right an operation needs (`x-fundus-permission`):
 * `owner` (an active holder of the built-in
 * `owner` role), a platform permission id (`platform.manage_users`,
 * ADR G-0012 §6.6) or a right of services (`platform.write_relationships`).
 */
export type ITenantPermission = "owner" | IPlatformPermissionId | IServicePermissionId;

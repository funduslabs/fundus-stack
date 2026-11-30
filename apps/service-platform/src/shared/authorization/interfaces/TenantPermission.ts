import type { PlatformPermissionId } from "./PlatformPermissionId.ts";

/**
 * A tenant-wide right an operation needs (`x-fundus-permission`):
 * `member` (every active user), `owner` (an active holder of the built-in
 * `owner` role) or a platform permission id (`platform.manage_users`,
 * ADR G-0012 §6.6).
 */
export type TenantPermission = "member" | "owner" | PlatformPermissionId;

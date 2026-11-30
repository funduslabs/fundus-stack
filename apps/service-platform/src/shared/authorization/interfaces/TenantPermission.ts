/**
 * A tenant-wide right an operation needs (`x-fundus-permission`):
 * `member` (every active user) or a platform permission id
 * (`platform.manage_users`, ADR G-0012 §6.6).
 */
export type TenantPermission =
  | "member"
  | "platform.view_directory"
  | "platform.manage_organization"
  | "platform.manage_users"
  | "platform.manage_teams"
  | "platform.manage_webhooks";

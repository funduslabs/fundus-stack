import { spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";

/**
 * The name of a tenant-wide right in the SpiceDB `tenant` definition:
 * `platform.manage_users` is `platform_manage_users`, `member` stays and
 * `owner` is `is_owner` (the relation `owner` of active members). A
 * permission id of a product is translated the same way (`notes.edit` is
 * `notes_edit`).
 *
 * @param permission - The id of the tenant-wide right, `<slug>.<name>`, `member` or `owner`.
 * @returns The SpiceDB permission name.
 */
export function spiceDbPermissionOf(permission: string): string {
  if (permission === "owner") return "is_owner";
  return spiceDbPermissionNameOf(permission);
}

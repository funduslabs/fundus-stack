/**
 * The SpiceDB name of a tenant-wide permission: `notes.use` is `notes_use`.
 */
export function spiceDbPermissionOf(permission: string): string {
  return permission.replaceAll(".", "_");
}

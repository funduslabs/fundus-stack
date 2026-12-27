/**
 * The SpiceDB name of a permission id or a product slug, since SpiceDB
 * allows neither dots nor hyphens in a name: `data-catalog.use` is
 * `data_catalog_use`. The only translation from permission ids to SpiceDB.
 *
 * @param permissionId - The permission id or product slug, which may contain dots and hyphens.
 * @returns The name with every dot and hyphen replaced by an underscore.
 */
export function spiceDbPermissionNameOf(permissionId: string): string {
  return permissionId.replace(/[.-]/gu, "_");
}

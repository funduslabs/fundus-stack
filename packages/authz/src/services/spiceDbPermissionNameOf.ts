/**
 * The SpiceDB name of a permission id or a product slug, since SpiceDB
 * allows neither dots nor hyphens in a name: `mcp-gateway.use` is
 * `mcp_gateway_use`. The only translation from permission ids to SpiceDB.
 */
export function spiceDbPermissionNameOf(permissionId: string): string {
  return permissionId.replace(/[.-]/gu, "_");
}

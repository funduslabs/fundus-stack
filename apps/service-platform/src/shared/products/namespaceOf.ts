/**
 * The namespace of a product slug in permissions, event types and SpiceDB
 * definitions: `mcp-gateway` is `mcp_gateway`.
 */
export function namespaceOf(slug: string): string {
  return slug.replaceAll("-", "_");
}

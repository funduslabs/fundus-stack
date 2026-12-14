/**
 * The namespace of a product slug (ADR G-0016 §1): `mcp-gateway` is
 * `mcp_gateway`. It names the product's SpiceDB
 * definitions (`<namespace>/…`); permissions carry the slug (`<slug>.<name>`).
 */
export function namespaceOf(slug: string): string {
  return slug.replaceAll("-", "_");
}

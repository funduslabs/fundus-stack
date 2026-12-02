/**
 * The namespace of a product slug (ADR G-0016 §1): `mcp-gateway` is
 * `mcp_gateway`. It names the product's permissions
 * (`<namespace>.<name>`) and SpiceDB definitions (`<namespace>/…`).
 */
export function namespaceOf(slug: string): string {
  return slug.replaceAll("-", "_");
}

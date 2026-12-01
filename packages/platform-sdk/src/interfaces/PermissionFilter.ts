/** `filter[…]` of `permissions.list`. */
export interface PermissionFilter {
  /** `platform` or product namespaces, e.g. `mcp_gateway`. */
  readonly namespace?: readonly string[];
  /** Product slugs, e.g. `mcp-gateway`. */
  readonly product?: readonly string[];
}

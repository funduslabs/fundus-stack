/** `filter[…]` of `permissions.list`. */
export interface IPermissionFilter {
  /** `platform` or product slugs, e.g. `mcp-gateway`. */
  readonly namespace?: readonly string[];
  /** Product slugs, e.g. `mcp-gateway`. */
  readonly product?: readonly string[];
}

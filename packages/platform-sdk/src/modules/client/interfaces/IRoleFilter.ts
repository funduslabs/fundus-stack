/** `filter[…]` of `roles.list`. */
export interface IRoleFilter {
  /** Built-in roles by name; `none` for custom roles. */
  readonly builtIn?: readonly ("owner" | "admin" | "member" | "none")[];
  /** Roles that contain any of these permissions, e.g. `mcp-gateway.use`. */
  readonly permission?: readonly string[];
  /** At least two characters; matches the name. */
  readonly search?: string;
}

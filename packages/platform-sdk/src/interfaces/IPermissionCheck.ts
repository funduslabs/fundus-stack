/** One permission check of `authz.evaluate`. */
export interface IPermissionCheck {
  /** `<type>:<id>`, e.g. `mcp_gateway/server:srv_1`. */
  readonly resource: string;
  /** The permission, e.g. `call`. */
  readonly permission: string;
  /** `<type>:<id>` or `<type>:<id>#<relation>`; default: the caller. Naming one needs `platform.check_access`. */
  readonly subject?: string;
}

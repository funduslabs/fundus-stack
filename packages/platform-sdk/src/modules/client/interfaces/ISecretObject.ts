/** An object of the service that references secrets. */
export interface ISecretObject {
  /** The tenant of the object. */
  readonly tenantId: string;
  /** The object as SpiceDB names it, `<definition>:<id>`, such as `mcp_gateway/server:123`. */
  readonly object: string;
}

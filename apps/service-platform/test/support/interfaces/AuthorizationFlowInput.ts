/**
 * A user authorizing an application through the whole code flow.
 */
export interface AuthorizationFlowInput {
  /** Alias of the signed-in user. */
  readonly principal: string;
  /** Alias of the registered application. */
  readonly application: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** `scope` of the request. */
  readonly scope: string;
  /** Product whose OAuth resource `/mcp` is the `resource`; absent for sign-in only. */
  readonly product?: string;
}

/**
 * Where `discoverOAuthTarget` starts.
 */
export interface DiscoverOAuthTargetInput {
  /** URL of the protected resource, e.g. a vendor's MCP server. */
  readonly resource: string;
  /** The `WWW-Authenticate` header of the resource's `401`; its `resource_metadata` and `scope` are used. */
  readonly wwwAuthenticate?: string;
  /**
   * Issuer of the authorization server, for a target without Protected
   * Resource Metadata. Skips that step; no resource indicator is sent then.
   */
  readonly issuer?: string;
  /** Cancels discovery. */
  readonly signal?: AbortSignal;
}

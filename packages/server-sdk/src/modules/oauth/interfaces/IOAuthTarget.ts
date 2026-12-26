/**
 * What `discoverOAuthTarget` found about a target system's authorization
 * server. Plain data: the product stores it with the connection and
 * passes it back to every other call.
 */
export interface IOAuthTarget {
  /** Issuer of the authorization server (RFC 8414). */
  readonly issuer: string;
  /** The resource indicator sent on every request (RFC 8707); absent when the target was not discovered through its Protected Resource Metadata. */
  readonly resource?: string;
  /** Where the person authorizes. */
  readonly authorizationEndpoint: string;
  /** Where codes and refresh tokens are exchanged. */
  readonly tokenEndpoint: string;
  /** Dynamic Client Registration endpoint (RFC 7591), when offered. */
  readonly registrationEndpoint?: string;
  /** Token revocation endpoint (RFC 7009), when offered. */
  readonly revocationEndpoint?: string;
  /** Scopes requested when the caller names none: from the `401` challenge, else the resource's `scopes_supported`. */
  readonly scopes?: readonly string[];
  /** Client authentication methods the token endpoint accepts. */
  readonly tokenEndpointAuthMethods: readonly string[];
  /** Client authentication methods the revocation endpoint accepts, when the server says. */
  readonly revocationEndpointAuthMethods?: readonly string[];
  /** Whether the authorization response carries `iss` (RFC 9207); it is then required. */
  readonly isIssParameterSupported: boolean;
}

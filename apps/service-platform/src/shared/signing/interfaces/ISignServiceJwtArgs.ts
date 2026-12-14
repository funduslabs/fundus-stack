/**
 * The claims of a JWT that authenticates a call to a service (policy § 9.6
 * (1)), besides `jti`, `iat` and `exp`, which are set.
 */
export interface ISignServiceJwtArgs {
  /** `iss`: the issuer of the tenant, or the operator address for an operator. */
  readonly issuer: string;
  /** `sub`: the principal. */
  readonly subject: string;
  /** `aud`: the one service that may accept the token. */
  readonly audience: string;
  /** `client_id`: the client that made the call. */
  readonly clientId: string;
  /** `tenantId`; left out only for an operator. */
  readonly tenantId?: string;
  /** `act.sub`: who acts for `sub`, when that is another principal (RFC 8693). */
  readonly actor?: string;
}

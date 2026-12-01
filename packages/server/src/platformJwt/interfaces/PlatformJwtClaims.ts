/**
 * The claims of a verified platform JWT (ADR G-0012 §4).
 */
export interface PlatformJwtClaims {
  /** The tenant issuer, `https://<tenant-host>/`. */
  readonly iss: string;
  /** The product slug. */
  readonly aud: string;
  /** The principal id (`usr_…`, `sac_…`). */
  readonly sub: string;
  /** Whether the principal is a user or a service account. */
  readonly principalType: "user" | "service_account";
  /** The tenant of the request; the only source of the tenant (ADR G-0011 §7.4.1). */
  readonly tenantId: string;
  /** The OAuth client acting for the principal (RFC 8693 `act`), when the request came with an OAuth access token. */
  readonly act?: { readonly sub: string } | undefined;
  /** Id of the JWT, for logging and replay detection. */
  readonly jti: string;
  /** When the JWT was issued, in seconds since the epoch. */
  readonly iat: number;
  /** When the JWT expires, in seconds since the epoch (60 seconds after `iat`). */
  readonly exp: number;
}

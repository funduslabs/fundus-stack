/**
 * Who calls a product, taken only from the verified platform JWT (ADR
 * G-0011 §6.7, §7.4.1): put into the request context by
 * `createProductAuthenticationMiddleware`, read with `readPlatformCaller`.
 */
export interface PlatformCaller {
  /** The tenant of the request; never taken from the body, path or query. */
  readonly tenantId: string;
  /** The principal: its id (`sub`) and whether it is a user or a service account. */
  readonly principal: { readonly id: string; readonly type: "user" | "service_account" };
  /** The OAuth client acting for the principal (`act.sub`), when there is one. */
  readonly actingClientId?: string;
  /** The JWT itself, which the product forwards when it calls the platform for the caller (ADR G-0012 §5.1). */
  readonly token: string;
  /** Id of the JWT (`jti`), for logging. */
  readonly tokenId: string;
  /** When the JWT was issued (`iat`), in seconds since the epoch, for logging. */
  readonly issuedAt: number;
}

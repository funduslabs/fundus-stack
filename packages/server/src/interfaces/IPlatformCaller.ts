/**
 * Who calls a product, taken only from the verified platform JWT (policy
 * § 9.6 (5)): put into the request context by
 * `authenticateProductRequest`, read with `readPlatformCaller`.
 */
export interface IPlatformCaller {
  /** The principal: the subject of authorisation decisions, and who to record. */
  readonly sub: string;
  /** The tenant of the request; never taken from the body, path or query. */
  readonly tenantId: string;
  /** The principal that acts for `sub` (RFC 8693), when there is one. */
  readonly act?: { readonly sub: string };
  /** The OAuth client that made the call (`client_id`), only to be recorded. */
  readonly clientId: string;
}

declare module "h3" {
  interface H3EventContext {
    /** The caller of a product request, set by `authenticateProductRequest` (`PLATFORM_CALLER_KEY`). */
    fundusPlatformCaller?: IPlatformCaller;
  }
}

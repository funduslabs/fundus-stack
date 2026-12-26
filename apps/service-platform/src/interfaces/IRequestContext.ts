import type { IRequestFields } from "@fundusstack/server-sdk/http";
import type { IPrincipal } from "./IPrincipal.ts";
import type { ITenant } from "./ITenant.ts";

/**
 * The context the functions of a request get as their first argument: what
 * is known about the current request (`IRequestFields` of
 * `@fundusstack/server-sdk/http`). Route middleware add to it (the tenant, the
 * principal); `readRequestContext` reads it from the request. The shared
 * objects come from `clients/`.
 */
export interface IRequestContext extends IRequestFields {
  /** Logger that adds `traceId`, `spanId` and, once known, the caller to every line. */
  readonly logger: IRequestFields["logger"];
  /** The request span's trace context, from `traceparent` or newly created. */
  readonly trace: IRequestFields["trace"];
  /** The tenant of the request (`resolveTenant`): of its JWT, or of its host; absent for an operator. */
  readonly tenant?: ITenant;
  /** Who sends the request, set by `requireAuthentication`; absent for public operations. */
  readonly principal?: IPrincipal;
}

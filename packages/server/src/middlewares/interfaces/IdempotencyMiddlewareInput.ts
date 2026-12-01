import type { ServerRequestContext } from "../../interfaces/ServerRequestContext.ts";

/**
 * What {@link createIdempotencyMiddleware} needs from the service.
 */
export interface IdempotencyMiddlewareInput<TContext extends ServerRequestContext> {
  /** Who a key belongs to, e.g. tenant and principal; keys of different scopes never meet. */
  readonly scopeOf: (context: TContext) => string;
  /** How long a stored response is kept, in milliseconds. */
  readonly retentionOf: (context: TContext) => number;
}

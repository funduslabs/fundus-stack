import type { NextHandler } from "./NextHandler.ts";
import type { ServerRequestContext } from "./ServerRequestContext.ts";

/**
 * One cross-cutting step around the dispatcher. It may answer itself, or
 * call `next` with the context (extended, e.g. with the tenant) and change
 * the response.
 */
export type Middleware<TContext extends ServerRequestContext = ServerRequestContext> = (
  context: TContext,
  next: NextHandler<TContext>,
) => Promise<Response>;

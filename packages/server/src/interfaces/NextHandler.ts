import type { ServerRequestContext } from "./ServerRequestContext.ts";

/**
 * The rest of the pipeline after a middleware, called with the (possibly
 * extended) context.
 */
export type NextHandler<TContext extends ServerRequestContext = ServerRequestContext> = (
  context: TContext,
) => Promise<Response>;

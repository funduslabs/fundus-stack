import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";

/**
 * The rest of the pipeline after a middleware, called with the (possibly
 * extended) context.
 */
export type NextHandler = (context: RequestContext) => Promise<Response>;

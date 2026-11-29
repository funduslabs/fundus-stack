import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import type { NextHandler } from "./NextHandler.ts";

/**
 * One cross-cutting step around the dispatcher. It may answer itself, or
 * call `next` with the context (extended, e.g. with the tenant) and change
 * the response.
 */
export type Middleware = (context: RequestContext, next: NextHandler) => Promise<Response>;

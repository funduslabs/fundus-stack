import type { HttpOperations } from "./HttpOperations.ts";
import type { RequestContext } from "./RequestContext.ts";

/**
 * The request context of the services of the HTTP layer that run
 * operations of the modules (authentication, lookups, client
 * certificates), with those operations (`readOperationsContext`).
 */
export interface OperationsContext extends RequestContext {
  /** What the HTTP layer runs of the modules, put on the request event by the Nitro plugin. */
  readonly httpOperations: HttpOperations;
}

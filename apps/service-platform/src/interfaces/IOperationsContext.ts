import type { IHttpOperations } from "./IHttpOperations.ts";
import type { IRequestContext } from "./IRequestContext.ts";

/**
 * The request context of the services of the HTTP layer that run
 * operations of the modules (authentication, lookups, client
 * certificates), with those operations (`readOperationsContext`).
 */
export interface IOperationsContext extends IRequestContext {
  /** What the HTTP layer runs of the modules, put on the request event by the Nitro plugin. */
  readonly httpOperations: IHttpOperations;
}

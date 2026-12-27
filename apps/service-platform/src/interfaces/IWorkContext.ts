import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { ITraceContext } from "@fundusstack/server-sdk/http";

/**
 * What a piece of work runs with besides the shared objects of `clients/`:
 * the logger it writes to and the span it runs in. A request's context
 * (`RequestContext`) is one; a background round, the handling of an event
 * and a server command make their own.
 */
export interface IWorkContext {
  /** The logger: the request's, which names it, or the service logger (`useLogger`). */
  readonly logger: ILogger;
  /**
   * The span the work runs in: the request's, or that of a background round,
   * the handling of an event or a delivery attempt (`tracedContextOf`);
   * absent at start and in a server command.
   */
  readonly trace?: ITraceContext;
}

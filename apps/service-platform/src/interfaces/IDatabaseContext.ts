import type { ITraceContext } from "@fundusstack/server";

/**
 * What database code needs of the work it runs for; the pool, the outbox and
 * the refused exchanges come from `clients/`.
 */
export interface IDatabaseContext {
  /**
   * The span the work runs in: the request's, or that of a background
   * round or the handling of an event (`tracedContextOf`). The events of
   * its transactions carry its `traceparent`.
   */
  readonly trace?: ITraceContext;
}

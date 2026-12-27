import type { ITraceContext } from "@fundusstack/server-sdk/http";
import type { ITenant } from "./ITenant.ts";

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
  /**
   * The tenant of a request as it was when the request was authenticated; a
   * transaction of it refuses the request once its phase is another
   * (`phaseChangeOf`). Absent outside a request.
   */
  readonly tenant?: Pick<ITenant, "id" | "phase">;
}

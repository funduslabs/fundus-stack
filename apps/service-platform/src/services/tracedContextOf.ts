import type { ITraceContext } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";

/**
 * The context of work inside a span outside a request (a round of a
 * background job, the handling of an event, a delivery attempt): its log
 * entries name the span, and the events its tenant transactions emit carry
 * its `traceparent` (policy § 10.7 (3)).
 *
 * @param context - The work context outside the span.
 * @param trace - The trace context of the span.
 * @returns The work context with the trace and a logger that names the span.
 */
export function tracedContextOf(context: IWorkContext, trace: ITraceContext): IWorkContext {
  return {
    ...context,
    trace,
    logger: context.logger.child({ traceId: trace.traceId, spanId: trace.spanId }),
  };
}

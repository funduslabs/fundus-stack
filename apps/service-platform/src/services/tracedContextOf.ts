import type { TraceContext } from "@fundusstack/server";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";

/**
 * The application context inside a span outside a request (a round of a
 * background job, the handling of an event, a delivery attempt): its log
 * entries name the span, and the events its tenant transactions emit carry
 * its `traceparent` (policy § 10.7 (3)).
 */
export function tracedContextOf(context: ApplicationContext, trace: TraceContext): ApplicationContext {
  return {
    ...context,
    trace,
    logger: context.logger.child({ traceId: trace.traceId, spanId: trace.spanId }),
  };
}

import { type Link, ROOT_CONTEXT, SpanKind, SpanStatusCode, trace } from "@opentelemetry/api";
import type { ITraceContext } from "../interfaces/ITraceContext.ts";
import { parseTraceparent } from "./parseTraceparent.ts";
import { readTraceContext } from "./readTraceContext.ts";
import type { IRunInSpanArgs } from "../interfaces/IRunInSpanArgs.ts";
import type { ITelemetry } from "../interfaces/ITelemetry.ts";
import { remoteSpanContextOf } from "./remoteSpanContextOf.ts";
import { traceContextOf } from "./traceContextOf.ts";

/**
 * Runs work outside a request in a span of its own (policy § 10.7 (4)): a
 * round of a background job, the handling of an event or other message, a
 * delivery. With `traceparent` the span is a child of that trace and links
 * to it, so one trace id follows a request over the outbox to every
 * service that handles its event; a service that receives an event calls
 * this with the event's `traceparent` to link its handling. The work gets
 * the span's trace context, to log and to send as `traceparent`
 * (`formatTraceparent`) with the calls it makes inside the installation. A
 * rejection or a failed `IResult` marks the span failed. Without telemetry
 * the work still gets a trace context that continues `traceparent`.
 *
 * @param telemetry - The tracer of the service, or `undefined` without telemetry.
 * @param input - Name, kind, the trace to continue and attributes of the span.
 * @param work - What runs in the span.
 * @returns What the work returns.
 */
export function runInSpan<TResult>(
  telemetry: Pick<ITelemetry, "tracer"> | undefined,
  input: IRunInSpanArgs,
  work: (trace: ITraceContext) => Promise<TResult>,
): Promise<TResult> {
  if (telemetry === undefined) return work(readTraceContext(input.traceparent ?? null));
  const parent = parseTraceparent(input.traceparent ?? null);
  const parentContext = parent === undefined ? undefined : remoteSpanContextOf(parent);
  const links: Link[] = parentContext === undefined ? [] : [{ context: parentContext }];
  const span = telemetry.tracer.startSpan(
    input.name,
    {
      kind: spanKindOf(input.kind ?? "internal"),
      links,
      ...(input.attributes === undefined ? {} : { attributes: input.attributes }),
    },
    parentContext === undefined ? ROOT_CONTEXT : trace.setSpanContext(ROOT_CONTEXT, parentContext),
  );
  return work(traceContextOf(span, parent)).then(
    (result) => {
      if (isFailedResult(result)) span.setStatus({ code: SpanStatusCode.ERROR });
      span.end();
      return result;
    },
    (error: unknown) => {
      span.setStatus({ code: SpanStatusCode.ERROR });
      span.end();
      // The work's own rejection, passed on unchanged.
      return Promise.reject(error);
    },
  );
}

/** Whether a value is a failed `IResult` of `@fundusstack/platform-sdk/core`. */
function isFailedResult(value: unknown): boolean {
  return typeof value === "object" && value !== null && "isOk" in value && value.isOk === false;
}

/** The span kind of OpenTelemetry for a kind of work. */
function spanKindOf(kind: "internal" | "consumer" | "producer"): SpanKind {
  return { internal: SpanKind.INTERNAL, consumer: SpanKind.CONSUMER, producer: SpanKind.PRODUCER }[kind];
}

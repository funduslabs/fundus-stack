import { err, ok } from "@fundusstack/platform-sdk/core";
import { SpanKind, SpanStatusCode } from "@opentelemetry/api";
import {
  InMemorySpanExporter,
  type ReadableSpan,
  SimpleSpanProcessor,
  TracerProvider,
} from "@opentelemetry/sdk-trace";
import { describe, expect, it } from "vitest";
import { formatTraceparent, runInSpan } from "@fundusstack/server-sdk/http";

const TRACEPARENT = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";

/** A tracer whose ended spans stay in memory; `finished` waits for their export. */
function createTracer(): {
  readonly tracer: ReturnType<TracerProvider["getTracer"]>;
  readonly finished: () => Promise<ReadableSpan[]>;
} {
  const exporter = new InMemorySpanExporter();
  const provider = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter })] });
  return {
    tracer: provider.getTracer("test"),
    finished: async () => {
      await provider.forceFlush();
      return exporter.getFinishedSpans();
    },
  };
}

describe("runInSpan", () => {
  it("continues an event's trace as child of its traceparent and links to it", async () => {
    const { tracer, finished } = createTracer();
    const trace = await runInSpan(
      { tracer },
      {
        name: "outbox.event",
        kind: "consumer",
        traceparent: TRACEPARENT,
        attributes: { "fundus.event.type": "x.y.z" },
      },
      async (context) => context,
    );
    const [span] = await finished();
    expect(span?.name).toBe("outbox.event");
    expect(span?.kind).toBe(SpanKind.CONSUMER);
    expect(span?.spanContext().traceId).toBe("4bf92f3577b34da6a3ce929d0e0e4736");
    expect(span?.parentSpanContext?.spanId).toBe("00f067aa0ba902b7");
    expect(span?.links.map((link) => link.context.spanId)).toEqual(["00f067aa0ba902b7"]);
    expect(span?.attributes).toEqual({ "fundus.event.type": "x.y.z" });
    expect(trace).toEqual({
      traceId: "4bf92f3577b34da6a3ce929d0e0e4736",
      spanId: span?.spanContext().spanId,
      parentSpanId: "00f067aa0ba902b7",
      flags: "01",
    });
    expect(formatTraceparent(trace)).toMatch(/^00-4bf92f3577b34da6a3ce929d0e0e4736-[0-9a-f]{16}-01$/);
  });

  it("starts a new trace without a valid traceparent", async () => {
    const { tracer, finished } = createTracer();
    for (const traceparent of [undefined, "00-garbage", `00-${"0".repeat(32)}-00f067aa0ba902b7-01`]) {
      const trace = await runInSpan(
        { tracer },
        { name: "outbox round", traceparent },
        async (context) => context,
      );
      expect(trace.parentSpanId).toBeUndefined();
      expect(trace.traceId).not.toBe("4bf92f3577b34da6a3ce929d0e0e4736");
    }
    const spans = await finished();
    expect(spans.map((span) => [span.kind, span.parentSpanContext, span.links])).toEqual(
      Array.from({ length: 3 }, () => [SpanKind.INTERNAL, undefined, []]),
    );
  });

  it("marks the span failed for a rejection or a failed result, and ends it either way", async () => {
    const { tracer, finished } = createTracer();
    await expect(
      runInSpan({ tracer }, { name: "thrown" }, async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    expect(await runInSpan({ tracer }, { name: "failed" }, async () => err(new Error("no")))).toMatchObject({
      isOk: false,
    });
    expect(await runInSpan({ tracer }, { name: "fine" }, async () => ok(1))).toEqual(ok(1));
    expect((await finished()).map((span) => [span.name, span.status.code])).toEqual([
      ["thrown", SpanStatusCode.ERROR],
      ["failed", SpanStatusCode.ERROR],
      ["fine", SpanStatusCode.UNSET],
    ]);
  });

  it("gives the work a trace context that continues the traceparent without telemetry", async () => {
    const trace = await runInSpan(
      undefined,
      { name: "outbox.event", traceparent: TRACEPARENT },
      async (context) => context,
    );
    expect(trace).toMatchObject({
      traceId: "4bf92f3577b34da6a3ce929d0e0e4736",
      parentSpanId: "00f067aa0ba902b7",
    });
    expect(trace.spanId).toMatch(/^[0-9a-f]{16}$/);
  });
});

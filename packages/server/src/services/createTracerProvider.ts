import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import {
  BatchSpanProcessor,
  ParentBasedSampler,
  TraceIdRatioBasedSampler,
  TracerProvider,
} from "@opentelemetry/sdk-trace";
import type { ICreateTracerProviderArgs } from "../interfaces/ICreateTracerProviderArgs.ts";
import { otlpSignalUrl } from "./otlpSignalUrl.ts";

/**
 * Creates the tracer provider of the service. Spans keep the caller's
 * sampling decision and sample new traces by `sampleRatio`. They are
 * exported in batches over OTLP when configured; otherwise they only set
 * the trace ids of the request and are dropped when they end.
 *
 * @param input - The resource that describes the service and the OTLP configuration, if any.
 * @returns The tracer provider, which the caller shuts down.
 */
export function createTracerProvider(input: ICreateTracerProviderArgs): TracerProvider {
  const spanProcessors =
    input.otlp === undefined
      ? []
      : [
          new BatchSpanProcessor({
            exporter: new OTLPTraceExporter({
              url: otlpSignalUrl(input.otlp.endpoint, "traces"),
              headers: input.otlp.headers,
            }),
            scheduledDelayMillis: input.otlp.exportInterval,
          }),
        ];
  return new TracerProvider({
    resource: input.resource,
    sampler: new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(input.otlp?.sampleRatio ?? 1) }),
    spanProcessors,
  });
}

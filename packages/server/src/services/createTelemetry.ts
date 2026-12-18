import { PrometheusExporter } from "@opentelemetry/exporter-prometheus";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { createMeterProvider } from "./createMeterProvider.ts";
import { createTracerProvider } from "./createTracerProvider.ts";
import type { ITelemetry } from "../interfaces/ITelemetry.ts";
import type { ICreateTelemetryArgs } from "../interfaces/ICreateTelemetryArgs.ts";
import { REQUEST_DURATION_BUCKETS } from "../constants/REQUEST_DURATION_BUCKETS.ts";
import { startMetricsServer } from "./startMetricsServer.ts";

/**
 * Sets up OpenTelemetry for a service (ADR G-0011 §10): a tracer for the
 * request spans, a meter with the request duration histogram, OTLP export
 * of both when `otlp` is configured, and the Prometheus endpoint on its own
 * port (`prometheus`, on by default in the configuration). Nothing is registered globally, so several
 * services or tests in one process do not share state.
 */
export function createTelemetry(input: ICreateTelemetryArgs): ITelemetry {
  const resource = resourceFromAttributes({
    "service.name": input.build.name,
    "service.version": input.build.version,
  });
  const { otlp, prometheus: prometheusConfig } = input.config;
  const prometheus =
    prometheusConfig === undefined
      ? undefined
      : new PrometheusExporter({ preventServerStart: true, withoutScopeInfo: true });
  const tracerProvider = createTracerProvider({ resource, otlp });
  const meterProvider = createMeterProvider({ resource, otlp, prometheus });
  const metricsServer =
    prometheus === undefined || prometheusConfig === undefined
      ? undefined
      : startMetricsServer({ exporter: prometheus, config: prometheusConfig, logger: input.logger });
  const meter = meterProvider.getMeter(input.build.name, input.build.version);
  return {
    tracer: tracerProvider.getTracer(input.build.name, input.build.version),
    meter,
    requestDuration: meter.createHistogram("http.server.request.duration", {
      description: "Duration of HTTP server requests.",
      unit: "s",
      advice: { explicitBucketBoundaries: REQUEST_DURATION_BUCKETS },
    }),
    prometheusUrl: metricsServer?.url ?? Promise.resolve(undefined),
    shutdown: async () => {
      await metricsServer?.close();
      await Promise.all([tracerProvider.shutdown(), meterProvider.shutdown()]);
    },
  };
}

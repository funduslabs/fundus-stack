import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { type IMetricReader, MeterProvider, PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import type { ICreateMeterProviderArgs } from "../interfaces/ICreateMeterProviderArgs.ts";
import { otlpSignalUrl } from "./otlpSignalUrl.ts";

/** Longest time one OTLP metric export may take. */
const MAX_EXPORT_TIMEOUT_MS = 30_000;

/**
 * Creates the meter provider of the service with a reader for each way
 * out: pulled by Prometheus from its endpoint, and, when configured,
 * pushed over OTLP every `exportInterval`.
 *
 * @param input - The resource that describes the service, the OTLP configuration if any and the Prometheus exporter.
 * @returns The meter provider, which the caller shuts down.
 */
export function createMeterProvider(input: ICreateMeterProviderArgs): MeterProvider {
  const readers: IMetricReader[] = [input.prometheus];
  if (input.otlp !== undefined) {
    readers.push(
      new PeriodicExportingMetricReader({
        exporter: new OTLPMetricExporter({
          url: otlpSignalUrl(input.otlp.endpoint, "metrics"),
          headers: input.otlp.headers,
        }),
        exportIntervalMillis: input.otlp.exportInterval,
        exportTimeoutMillis: Math.min(MAX_EXPORT_TIMEOUT_MS, input.otlp.exportInterval),
      }),
    );
  }
  return new MeterProvider({ resource: input.resource, readers });
}

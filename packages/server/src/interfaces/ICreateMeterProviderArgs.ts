import type { PrometheusExporter } from "@opentelemetry/exporter-prometheus";
import type { ICreateTracerProviderArgs } from "./ICreateTracerProviderArgs.ts";

/**
 * What {@link createMeterProvider} needs: the resource, the OTLP export
 * when configured, and the Prometheus reader.
 */
export interface ICreateMeterProviderArgs extends ICreateTracerProviderArgs {
  /** The reader behind the Prometheus endpoint. */
  readonly prometheus: PrometheusExporter;
}

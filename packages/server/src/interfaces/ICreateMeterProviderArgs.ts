import type { PrometheusExporter } from "@opentelemetry/exporter-prometheus";
import type { ICreateTracerProviderArgs } from "./ICreateTracerProviderArgs.ts";

/**
 * What {@link createMeterProvider} needs: the resource, the OTLP export
 * and the Prometheus reader, each when configured.
 */
export interface ICreateMeterProviderArgs extends ICreateTracerProviderArgs {
  /** The reader behind the Prometheus endpoint, when it is on. */
  readonly prometheus: PrometheusExporter | undefined;
}

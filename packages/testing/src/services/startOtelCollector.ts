import { GenericContainer, Wait } from "testcontainers";
import { containerImages } from "../constants/containerImages.ts";
import type { ContainerImageInput } from "../interfaces/ContainerImageInput.ts";
import type { IExportedMetricPoint } from "../interfaces/IExportedMetricPoint.ts";
import type { IExportedSpan } from "../interfaces/IExportedSpan.ts";
import type { IOtelCollector } from "../interfaces/IOtelCollector.ts";
import type { IOtlpExport } from "../interfaces/IOtlpExport.ts";
import { onNetwork } from "./onNetwork.ts";

/** Port of the OTLP/HTTP receiver inside the container. */
const OTLP_HTTP_PORT = 4318;

/** Port of the collector's health check, which answers once it runs. */
const HEALTH_PORT = 13133;

/** Name of the collector on the run's network. */
const NETWORK_NAME = "otel-collector";

/** Where the collector image reads its configuration. */
const CONFIG_PATH = "/etc/otelcol-contrib/config.yaml";

/**
 * The collector's configuration: the OTLP/HTTP receiver, and the file
 * exporter writing every export as one line of OTLP/JSON to stdout, which
 * the test reads from the container's log. Its own log goes to stderr; its
 * health check tells when it runs (the image has no shell to probe ports).
 */
function configOf(): string {
  return `extensions:
  health_check:
    endpoint: 0.0.0.0:${HEALTH_PORT}
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:${OTLP_HTTP_PORT}
exporters:
  file:
    path: /dev/stdout
service:
  extensions: [health_check]
  telemetry:
    logs:
      level: warn
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [file]
    metrics:
      receivers: [otlp]
      exporters: [file]
`;
}

/**
 * Starts the OpenTelemetry Collector (policy 06 § 6.3 (9)) with an
 * OTLP/HTTP receiver, and keeps the spans and metric data points the
 * service exports, read from the collector's file exporter on stdout.
 */
export async function startOtelCollector(input: ContainerImageInput = {}): Promise<IOtelCollector> {
  let spans: IExportedSpan[] = [];
  let metricPoints: IExportedMetricPoint[] = [];
  let pending = "";
  const receive = (line: string): void => {
    if (!line.startsWith('{"resource')) return;
    const exported = JSON.parse(line) as IOtlpExport;
    for (const resource of exported.resourceSpans ?? [])
      for (const scope of resource.scopeSpans ?? []) spans.push(...(scope.spans ?? []));
    for (const resource of exported.resourceMetrics ?? [])
      for (const scope of resource.scopeMetrics ?? [])
        for (const metric of scope.metrics ?? [])
          for (const point of [
            ...(metric.histogram?.dataPoints ?? []),
            ...(metric.sum?.dataPoints ?? []),
            ...(metric.gauge?.dataPoints ?? []),
          ])
            metricPoints.push({ name: metric.name, attributes: point.attributes ?? [] });
  };
  const container = await onNetwork(
    new GenericContainer(input.image ?? containerImages.otelCollector),
    input.network,
    NETWORK_NAME,
  )
    .withCopyContentToContainer([{ content: configOf(), target: CONFIG_PATH, mode: 0o644 }])
    .withExposedPorts(OTLP_HTTP_PORT, HEALTH_PORT)
    .withLogConsumer((stream) => {
      stream.on("data", (chunk: Buffer | string) => {
        const lines = `${pending}${chunk.toString()}`.split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines) receive(line.trim());
      });
    })
    .withWaitStrategy(Wait.forHttp("/", HEALTH_PORT).forStatusCode(200))
    .start();
  return {
    container,
    url: `http://${container.getHost()}:${container.getMappedPort(OTLP_HTTP_PORT)}`,
    ...(input.network === undefined ? {} : { networkUrl: `http://${NETWORK_NAME}:${OTLP_HTTP_PORT}` }),
    spans: () => spans,
    metricPoints: () => metricPoints,
    clear: () => {
      spans = [];
      metricPoints = [];
    },
  };
}

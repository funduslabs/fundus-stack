import { GenericContainer, Wait } from "testcontainers";
import { CONTAINER_IMAGES } from "../constants/CONTAINER_IMAGES.ts";
import type { IExportedMetricPoint } from "../interfaces/IExportedMetricPoint.ts";
import type { IExportedSpan } from "../interfaces/IExportedSpan.ts";
import type { IOtelCollector } from "../interfaces/IOtelCollector.ts";
import type { IStartOtelCollectorArgs } from "../interfaces/IStartOtelCollectorArgs.ts";
import { otlpRecordsOf } from "./otlpRecordsOf.ts";
import { onNetwork } from "./onNetwork.ts";

/** Port of the OTLP/HTTP receiver inside the container. */
const OTLP_HTTP_PORT = 4318;

/** Port of the collector's health check, which answers once it runs. */
const HEALTH_PORT = 13133;

/** Name of the collector on the run's network. */
const NETWORK_NAME = "otel-collector";

/** The resource attribute each receiver adds to what it receives. */
const RECEIVER_ATTRIBUTE = "fundus.test.receiver";

/** Where the collector image reads its configuration. */
const CONFIG_PATH = "/etc/otelcol-contrib/config.yaml";

/**
 * The collector's configuration: one OTLP/HTTP receiver per worker, whose
 * exports a processor marks with the receiver, and the file exporter
 * writing every export as one line of OTLP/JSON to stdout, which the test
 * reads from the container's log. Its own log goes to stderr; its health
 * check tells when it runs (the image has no shell to probe ports).
 */
function configOf(receivers: number): string {
  const numbers = Array.from({ length: receivers }, (_value, index) => index);
  const receiverLines = numbers.map(
    (n) => `  otlp/r${n}:\n    protocols:\n      http:\n        endpoint: 0.0.0.0:${OTLP_HTTP_PORT + n}\n`,
  );
  const processorLines = numbers.map(
    (n) =>
      `  resource/r${n}:\n    attributes:\n      - key: ${RECEIVER_ATTRIBUTE}\n        value: "${n}"\n        action: upsert\n`,
  );
  const pipelineLines = numbers.flatMap((n) =>
    ["traces", "metrics"].map(
      (signal) =>
        `    ${signal}/r${n}:\n      receivers: [otlp/r${n}]\n      processors: [resource/r${n}]\n      exporters: [file]\n`,
    ),
  );
  return [
    `extensions:\n  health_check:\n    endpoint: 0.0.0.0:${HEALTH_PORT}\n`,
    `receivers:\n${receiverLines.join("")}`,
    `processors:\n${processorLines.join("")}`,
    "exporters:\n  file:\n    path: /dev/stdout\n",
    "service:\n  extensions: [health_check]\n  telemetry:\n    logs:\n      level: warn\n",
    `  pipelines:\n${pipelineLines.join("")}`,
  ].join("");
}

/**
 * Starts the OpenTelemetry Collector (policy 06 § 6.3 (9)) with one or more
 * OTLP/HTTP receivers, and keeps the spans and metric data points the
 * services export, read from the collector's file exporter on stdout
 * (unless `shouldKeepRecords` is false). A
 * worker of a run that shares it reads its own receiver's with
 * `followOtelCollector`.
 *
 * @param input - The number of receivers (one when absent), the image, network and network name.
 * @returns The running collector with its receivers' addresses and the exported spans and metric points.
 */
export async function startOtelCollector(input: IStartOtelCollectorArgs = {}): Promise<IOtelCollector> {
  const name = input.name ?? NETWORK_NAME;
  let spans: IExportedSpan[] = [];
  let metricPoints: IExportedMetricPoint[] = [];
  const container = await collectorContainerOf(input, (line) => {
    if (input.shouldKeepRecords === false) return;
    const records = otlpRecordsOf(line.trim());
    spans.push(...records.spans);
    metricPoints.push(...records.metricPoints);
  }).start();
  const networkUrlOf = (receiver: number): string | undefined =>
    input.network === undefined ? undefined : `http://${name}:${OTLP_HTTP_PORT + receiver}`;
  const networkUrl = networkUrlOf(0);
  return {
    container,
    url: `http://${container.getHost()}:${container.getMappedPort(OTLP_HTTP_PORT)}`,
    ...(networkUrl === undefined ? {} : { networkUrl }),
    networkUrlOf,
    spans: () => spans,
    metricPoints: () => metricPoints,
    clear: () => {
      spans = [];
      metricPoints = [];
    },
  };
}

/** The collector's container, not yet started, which hands every complete line of its log to `onLine`. */
function collectorContainerOf(
  input: IStartOtelCollectorArgs,
  onLine: (line: string) => void,
): GenericContainer {
  const receivers = input.receivers ?? 1;
  let pending = "";
  return onNetwork(
    new GenericContainer(input.image ?? CONTAINER_IMAGES.otelCollector),
    input.network,
    input.name ?? NETWORK_NAME,
  )
    .withCopyContentToContainer([{ content: configOf(receivers), target: CONFIG_PATH, mode: 0o644 }])
    .withExposedPorts(
      ...Array.from({ length: receivers }, (_value, index) => OTLP_HTTP_PORT + index),
      HEALTH_PORT,
    )
    .withLogConsumer((stream) => {
      stream.on("data", (chunk: Buffer | string) => {
        const lines = `${pending}${chunk.toString()}`.split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines) onLine(line);
      });
    })
    .withWaitStrategy(Wait.forHttp("/", HEALTH_PORT).forStatusCode(200));
}

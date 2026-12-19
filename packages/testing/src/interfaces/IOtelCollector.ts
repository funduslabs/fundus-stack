import type { StartedTestContainer } from "testcontainers";
import type { IOtelRecords } from "./IOtelRecords.ts";

/**
 * The OpenTelemetry Collector of a test run (policy 06 § 6.3 (9)): the OTLP
 * receivers services export their traces and metrics to.
 */
export interface IOtelCollector extends IOtelRecords {
  /** The container, stopped at the end of the run. */
  readonly container: StartedTestContainer;
  /** Base URL of the first OTLP/HTTP receiver on the host; the service appends `/v1/traces` and `/v1/metrics`. */
  readonly url: string;
  /** The same receiver on the run's network, when the collector was started on one. */
  readonly networkUrl?: string;
  /** The URL of receiver `n` on the run's network, when the collector was started on one. */
  readonly networkUrlOf: (receiver: number) => string | undefined;
}

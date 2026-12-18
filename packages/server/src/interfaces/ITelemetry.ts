import type { Histogram, Meter, Tracer } from "@opentelemetry/api";

/**
 * The OpenTelemetry setup of a service, created once at start by
 * {@link createTelemetry} and kept in the application context
 * (`ServerApplication.telemetry`).
 */
export interface ITelemetry {
  /** Tracer of the service; the request fields middleware starts the span of every request with it. */
  readonly tracer: Tracer;
  /** Meter of the service; a product registers its own instruments here. */
  readonly meter: Meter;
  /** `http.server.request.duration` in seconds, by operation id, method, status and error type. */
  readonly requestDuration: Histogram;
  /** URL of the Prometheus endpoint once it listens; `undefined` when it is off or could not listen. */
  readonly prometheusUrl: Promise<string | undefined>;
  /** Exports what is still buffered, then stops the exporters and the Prometheus endpoint. */
  readonly shutdown: () => Promise<void>;
}

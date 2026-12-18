import type { IOtlpAttribute } from "./IOtlpAttribute.ts";

/**
 * A span the OpenTelemetry Collector of the run received (OTLP/JSON), as
 * far as tests read it.
 */
export interface IExportedSpan {
  /** The span name. */
  readonly name: string;
  /** 32 hex characters. */
  readonly traceId: string;
  /** 16 hex characters. */
  readonly spanId: string;
  /** The caller's span, when the trace was continued; empty or absent otherwise. */
  readonly parentSpanId?: string;
  /** The spans it links to, such as the span that published the event it handles. */
  readonly links?: readonly { readonly traceId: string; readonly spanId: string }[];
  /** Attributes as OTLP/JSON key-value pairs. */
  readonly attributes: readonly IOtlpAttribute[];
}

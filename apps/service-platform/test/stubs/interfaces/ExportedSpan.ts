import type { OtlpAttribute } from "./OtlpAttribute.ts";

/**
 * A span as the stub OTLP collector received it (OTLP/JSON), as far as
 * the steps read it.
 */
export interface ExportedSpan {
  /** The span name: the operation id, or the method when no route matched. */
  readonly name: string;
  /** 32 hex characters. */
  readonly traceId: string;
  /** 16 hex characters. */
  readonly spanId: string;
  /** The caller's span, when the trace was continued. */
  readonly parentSpanId?: string;
  /** The spans it links to, such as the span that published the event it handles. */
  readonly links?: readonly { readonly traceId: string; readonly spanId: string }[];
  /** Attributes as OTLP/JSON key-value pairs. */
  readonly attributes: readonly OtlpAttribute[];
}

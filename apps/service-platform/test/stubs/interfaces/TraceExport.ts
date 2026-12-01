import type { ExportedSpan } from "./ExportedSpan.ts";

/**
 * The parts of an OTLP/JSON trace export the stub collector reads.
 */
export interface TraceExport {
  /** Spans grouped by resource and instrumentation scope. */
  readonly resourceSpans?: readonly {
    readonly scopeSpans?: readonly { readonly spans?: readonly ExportedSpan[] }[];
  }[];
}

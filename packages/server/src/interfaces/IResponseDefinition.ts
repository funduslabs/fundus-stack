import type { z } from "zod";

/**
 * A documented response of an operation.
 */
export interface IResponseDefinition {
  /** The media type of the body; absent when the response has no body. */
  readonly contentType?: string;
  /** The zod schema of the body; absent when the response has no body. */
  readonly schema?: z.ZodType;
  /** For `text/event-stream`: the zod schema of the `data` of each event (`x-event-schema`). */
  readonly eventSchema?: z.ZodType;
  /** Names of the response headers the document lists, as written there; `ETag` makes the writer compute one. */
  readonly headers?: readonly string[];
}

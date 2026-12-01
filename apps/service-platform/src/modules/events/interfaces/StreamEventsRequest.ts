import type { z } from "zod";
import type { streamEventsQuerySchema } from "../schemas/streamEventsQuerySchema.ts";

/**
 * What `streamEventsHandler` reads from the request.
 */
export interface StreamEventsRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof streamEventsQuerySchema>;
}

import type { z } from "zod";
import type { eventsCreateDocumentSchema } from "../schemas/eventsCreateDocumentSchema.ts";
import type { createEventHeadersSchema } from "../schemas/createEventHeadersSchema.ts";

/**
 * What `createEventHandler` reads from the request.
 */
export interface CreateEventRequest {
  /** The validated request headers. */
  readonly headers: z.output<typeof createEventHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof eventsCreateDocumentSchema>;
}

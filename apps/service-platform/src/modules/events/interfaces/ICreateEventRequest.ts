import type { z } from "zod";
import type { eventsCreateDocumentSchema } from "../schemas/eventsCreateDocumentSchema.ts";
import type { createEventHeadersSchema } from "../schemas/createEventHeadersSchema.ts";

/**
 * What `createEventHandler` reads from the request.
 */
export interface ICreateEventRequest {
  /** The validated request headers. */
  readonly headers: z.infer<typeof createEventHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof eventsCreateDocumentSchema>;
}

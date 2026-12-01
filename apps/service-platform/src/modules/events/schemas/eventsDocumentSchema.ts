import { z } from "zod";
import { eventsSchema } from "./eventsSchema.ts";

/**
 * The OpenAPI component `EventsDocument`.
 */
export const eventsDocumentSchema = z.object({
  data: eventsSchema,
});

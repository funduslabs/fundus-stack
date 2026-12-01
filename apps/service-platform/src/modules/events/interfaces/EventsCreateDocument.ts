import type { z } from "zod";
import type { eventsCreateDocumentSchema } from "../schemas/eventsCreateDocumentSchema.ts";

/**
 * The OpenAPI component `EventsCreateDocument`, as its zod schema outputs it.
 */
export type EventsCreateDocument = z.output<typeof eventsCreateDocumentSchema>;

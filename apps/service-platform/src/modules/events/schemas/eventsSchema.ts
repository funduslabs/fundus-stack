import { z } from "zod";
import { eventsAttributesSchema } from "./eventsAttributesSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `Events`.
 */
export const eventsSchema = z.object({
  type: z.literal("events"),
  /**
   * The event id from the product's outbox.
   */
  id: idSchema,
  attributes: eventsAttributesSchema,
});

import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { notificationsAttributesSchema } from "./notificationsAttributesSchema.ts";

/** The OpenAPI component `Notifications`. */
export const notificationsSchema = z.object({
  type: z.literal("notifications"),
  id: idSchema,
  attributes: notificationsAttributesSchema,
  links: z.object({ self: z.string().optional() }).optional(),
});

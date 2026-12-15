import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/** The OpenAPI component `NotificationsUpdateDocument`: only the read state changes. */
export const notificationsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("notifications"),
    id: idSchema,
    attributes: z.object({ read: z.boolean().optional() }),
  }),
});

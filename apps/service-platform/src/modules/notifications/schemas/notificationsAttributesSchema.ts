import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/** The OpenAPI component `NotificationsAttributes`. */
export const notificationsAttributesSchema = z.object({
  /** Read-only: the type of the event the notification was created from. */
  eventType: z.string().optional(),
  /** Read-only: in the language of the reader. */
  title: z.string().optional(),
  /** Read-only: in the language of the reader. */
  body: z.string().optional(),
  read: z.boolean().optional(),
  /** Read-only. */
  createdAt: timestampSchema.optional(),
});

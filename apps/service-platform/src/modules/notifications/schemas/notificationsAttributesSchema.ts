import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/** The OpenAPI component `NotificationsAttributes`. */
export const notificationsAttributesSchema = z.object({
  /** Read-only: the type of the event the notification was created from. */
  eventType: z.string().optional(),
  /** Read-only: in the language of the reader. */
  title: z.string().optional(),
  /** Read-only: in the language of the reader. */
  body: z.string().optional(),
  /** Read-only: the path in the console of what it is about, `/<slug>/…`; absent when the product names none. */
  link: z.string().optional(),
  isRead: z.boolean().optional(),
  /** Read-only. */
  createdAt: timestampSchema.optional(),
});

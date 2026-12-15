import type { z } from "zod";
import type { notificationPathSchema } from "../schemas/notificationPathSchema.ts";
import type { notificationsUpdateDocumentSchema } from "../schemas/notificationsUpdateDocumentSchema.ts";
import type { updateNotificationHeadersSchema } from "../schemas/updateNotificationHeadersSchema.ts";

/** What `updateNotificationHandler` reads from the request. */
export interface UpdateNotificationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof notificationPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateNotificationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof notificationsUpdateDocumentSchema>;
}

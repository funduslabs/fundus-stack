import { z } from "zod";

/** Header parameters of `updateNotification` (PATCH /auth/notifications/{id}). */
export const updateNotificationHeadersSchema = z.object({
  /** Strong `ETag` of the resource. */
  "if-match": z.string(),
});

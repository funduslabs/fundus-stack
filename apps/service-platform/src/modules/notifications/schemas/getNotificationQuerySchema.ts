import { z } from "zod";

/** Query parameters of `getNotification` (GET /auth/notifications/{id}). */
export const getNotificationQuerySchema = z.object({
  "fields[notifications]": z.string().optional(),
});

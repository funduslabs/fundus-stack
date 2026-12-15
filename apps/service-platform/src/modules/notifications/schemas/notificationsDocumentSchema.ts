import { z } from "zod";
import { notificationsSchema } from "./notificationsSchema.ts";

/** The OpenAPI component `NotificationsDocument`. */
export const notificationsDocumentSchema = z.object({
  data: notificationsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});

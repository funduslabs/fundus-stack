import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/** Path parameters of `/auth/notifications/{id}`. */
export const notificationPathSchema = z.object({
  id: idSchema,
});

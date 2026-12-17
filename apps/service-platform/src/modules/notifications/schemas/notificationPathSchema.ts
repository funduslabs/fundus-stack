import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `/auth/notifications/{id}`. */
export const notificationPathSchema = z.object({
  id: idSchema,
});

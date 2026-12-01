import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { sessionsAttributesSchema } from "./sessionsAttributesSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `Sessions`.
 */
export const sessionsSchema = z.object({
  type: z.literal("sessions"),
  id: idSchema,
  attributes: sessionsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `users`.
       */
      user: toOneSchema.optional(),
    })
    .optional(),
});

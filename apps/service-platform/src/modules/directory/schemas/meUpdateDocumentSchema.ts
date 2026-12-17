import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `MeUpdateDocument`. Only the two preferences are
 * accepted: any other attribute, and any value outside the lists, is `400`.
 */
export const meUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("users"),
    id: idSchema,
    attributes: z
      .object({
        locale: z.enum(["en", "de"]).optional(),
        /**
         * `system` follows the operating system.
         */
        theme: z.enum(["system", "light", "dark"]).optional(),
      })
      .strict(),
  }),
});

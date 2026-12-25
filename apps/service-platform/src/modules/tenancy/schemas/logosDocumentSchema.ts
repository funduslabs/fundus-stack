import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * A JSON:API document of the logo; the OpenAPI component `LogosDocument`.
 */
export const logosDocumentSchema = z.object({
  data: z.object({
    type: z.literal("logos"),
    id: idSchema,
    attributes: z.object({
      image: z.string().nullable().optional(),
      background: z.enum(["light", "dark"]).optional(),
    }),
    links: z.object({ self: z.string() }).optional(),
  }),
});

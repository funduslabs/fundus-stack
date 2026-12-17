import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `ApplicationsUpdateDocument`.
 */
export const applicationsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("applications"),
    id: idSchema,
    attributes: z.object({
      status: z.enum(["active", "blocked"]).optional(),
    }),
  }),
});

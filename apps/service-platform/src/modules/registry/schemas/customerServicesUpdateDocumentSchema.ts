import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { customerServiceAccountSchema } from "./customerServiceAccountSchema.ts";

/**
 * The OpenAPI component `CustomerServicesUpdateDocument`: the slug never changes.
 */
export const customerServicesUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("customer-services"),
    id: idSchema,
    attributes: z
      .object({
        name: z.string().min(1).max(100).optional(),
        url: z.url().max(2048).optional(),
        certificateAuthority: z.string().min(1).max(65536).optional(),
        status: z.enum(["active", "disabled"]).optional(),
      })
      .optional(),
    relationships: z.object({ serviceAccount: customerServiceAccountSchema.optional() }).optional(),
  }),
});

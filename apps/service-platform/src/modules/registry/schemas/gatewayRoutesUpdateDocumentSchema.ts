import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `GatewayRoutesUpdateDocument`: the target never changes.
 */
export const gatewayRoutesUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("gateway-routes"),
    id: idSchema,
    attributes: z
      .object({
        url: z.url().max(2048).optional(),
        /** `null` for a public authority. */
        certificateAuthority: z.string().min(1).max(65536).nullable().optional(),
        isEnabled: z.boolean().optional(),
      })
      .optional(),
  }),
});

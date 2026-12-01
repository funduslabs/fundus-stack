import { z } from "zod";
import { permissionLinkageDocumentSchema } from "../../../shared/schemas/permissionLinkageDocumentSchema.ts";

/**
 * The OpenAPI component `RolesCreateDocument`.
 */
export const rolesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("roles"),
    attributes: z.object({
      name: z.string().min(1).max(120),
      description: z.string().max(500).optional(),
    }),
    relationships: z
      .object({
        permissions: permissionLinkageDocumentSchema.optional(),
      })
      .optional(),
  }),
});

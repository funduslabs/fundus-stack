import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { permissionLinkageDocumentSchema } from "../../../shared/schemas/permissionLinkageDocumentSchema.ts";

/**
 * The OpenAPI component `RolesUpdateDocument`.
 */
export const rolesUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("roles"),
    id: idSchema,
    attributes: z
      .object({
        name: z.string().min(1).max(120).optional(),
        description: z.string().max(500).optional(),
      })
      .optional(),
    relationships: z
      .object({
        /**
         * Replaces the role's whole set of permissions.
         */
        permissions: permissionLinkageDocumentSchema.optional(),
      })
      .optional(),
  }),
});

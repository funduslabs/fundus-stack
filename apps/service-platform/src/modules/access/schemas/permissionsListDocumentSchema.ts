import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { permissionsSchema } from "./permissionsSchema.ts";

/**
 * The OpenAPI component `PermissionsListDocument`.
 */
export const permissionsListDocumentSchema = z.object({
  data: z.array(permissionsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

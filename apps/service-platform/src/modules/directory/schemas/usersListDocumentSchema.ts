import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { usersSchema } from "../../../shared/schemas/usersSchema.ts";

/**
 * The OpenAPI component `UsersListDocument`.
 */
export const usersListDocumentSchema = z.object({
  data: z.array(usersSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

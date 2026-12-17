import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { teamsSchema } from "./teamsSchema.ts";

/**
 * The OpenAPI component `TeamsListDocument`.
 */
export const teamsListDocumentSchema = z.object({
  data: z.array(teamsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

import { z } from "zod";
import { assigneeIdentifierSchema } from "./assigneeIdentifierSchema.ts";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";

/**
 * The OpenAPI component `AssigneeLinkageDocument`.
 */
export const assigneeLinkageDocumentSchema = z.object({
  data: z.array(assigneeIdentifierSchema),
  links: listLinksSchema.optional(),
});

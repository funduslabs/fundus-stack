import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { teamMemberIdentifierSchema } from "./teamMemberIdentifierSchema.ts";

/**
 * The OpenAPI component `TeamMemberLinkageListDocument`.
 */
export const teamMemberLinkageListDocumentSchema = z.object({
  data: z.array(teamMemberIdentifierSchema),
  links: listLinksSchema.optional(),
});

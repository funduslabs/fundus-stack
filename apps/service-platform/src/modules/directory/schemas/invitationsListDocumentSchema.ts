import { z } from "zod";
import { invitationsSchema } from "./invitationsSchema.ts";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";

/**
 * The OpenAPI component `InvitationsListDocument`.
 */
export const invitationsListDocumentSchema = z.object({
  data: z.array(invitationsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

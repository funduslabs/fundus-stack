import { z } from "zod";
import { applicationsSchema } from "./applicationsSchema.ts";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";

/**
 * The OpenAPI component `ApplicationsListDocument`.
 */
export const applicationsListDocumentSchema = z.object({
  data: z.array(applicationsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

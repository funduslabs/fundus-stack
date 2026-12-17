import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { delegationsSchema } from "./delegationsSchema.ts";

/**
 * The OpenAPI component `DelegationsListDocument`.
 */
export const delegationsListDocumentSchema = z.object({
  data: z.array(delegationsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

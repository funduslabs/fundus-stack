import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { mfaFactorsSchema } from "./mfaFactorsSchema.ts";

/**
 * The OpenAPI component `MfaFactorsListDocument`.
 */
export const mfaFactorsListDocumentSchema = z.object({
  data: z.array(mfaFactorsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

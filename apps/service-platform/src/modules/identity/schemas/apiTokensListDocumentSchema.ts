import { z } from "zod";
import { apiTokensSchema } from "./apiTokensSchema.ts";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";

/**
 * The OpenAPI component `ApiTokensListDocument`.
 */
export const apiTokensListDocumentSchema = z.object({
  data: z.array(apiTokensSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

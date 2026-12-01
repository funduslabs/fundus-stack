import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { personalAccessTokensSchema } from "./personalAccessTokensSchema.ts";

/**
 * The OpenAPI component `PersonalAccessTokensListDocument`.
 */
export const personalAccessTokensListDocumentSchema = z.object({
  data: z.array(personalAccessTokensSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

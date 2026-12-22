import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { secretSourcesSchema } from "./secretSourcesSchema.ts";

/** The OpenAPI component `SecretSourcesListDocument`. */
export const secretSourcesListDocumentSchema = z.object({
  data: z.array(secretSourcesSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

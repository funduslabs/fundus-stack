import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { secretsSchema } from "./secretsSchema.ts";

/** The OpenAPI component `SecretsListDocument`. */
export const secretsListDocumentSchema = z.object({
  data: z.array(secretsSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

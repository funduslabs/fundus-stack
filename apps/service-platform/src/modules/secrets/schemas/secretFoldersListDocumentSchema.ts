import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { secretFoldersSchema } from "./secretFoldersSchema.ts";

/** The OpenAPI component `SecretFoldersListDocument`. */
export const secretFoldersListDocumentSchema = z.object({
  data: z.array(secretFoldersSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

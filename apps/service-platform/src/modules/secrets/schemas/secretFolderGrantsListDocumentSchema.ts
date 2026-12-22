import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { secretFolderGrantsSchema } from "./secretFolderGrantsSchema.ts";

/** The OpenAPI component `SecretFolderGrantsListDocument`. */
export const secretFolderGrantsListDocumentSchema = z.object({
  data: z.array(secretFolderGrantsSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});

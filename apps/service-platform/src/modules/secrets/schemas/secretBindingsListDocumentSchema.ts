import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { secretBindingsSchema } from "./secretBindingsSchema.ts";

/** The OpenAPI component `SecretBindingsListDocument`. */
export const secretBindingsListDocumentSchema = z.object({
  data: z.array(secretBindingsSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
